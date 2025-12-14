import { GoogleGenAI, Chat, GenerateContentResponse, FunctionDeclaration, Type, Tool } from "@google/genai";
import { db } from "./firebaseMock";
import { sheetService } from "./sheetService";

let chatSession: Chat | null = null;
let genAI: GoogleGenAI | null = null;

// --- Tool Definitions ---

const getUserInfoTool: FunctionDeclaration = {
  name: "getUserInfo",
  description: "Get the current officer's profile details including name, duty status, and ID.",
  parameters: {
    type: Type.OBJECT,
    properties: {
      userId: { type: Type.STRING, description: "The ID of the user (default to current user)" }
    },
    required: ["userId"]
  }
};

const updateUserStatusTool: FunctionDeclaration = {
  name: "updateUserStatus",
  description: "Update the officer's duty status (e.g. Patroli, Standby, Istirahat, Off Duty).",
  parameters: {
    type: Type.OBJECT,
    properties: {
      userId: { type: Type.STRING, description: "The ID of the user" },
      status: { type: Type.STRING, description: "The new status text" }
    },
    required: ["userId", "status"]
  }
};

const checkBalanceTool: FunctionDeclaration = {
  name: "checkBalance",
  description: "Check the officer's operational allowance balance.",
  parameters: {
    type: Type.OBJECT,
    properties: {
      userId: { type: Type.STRING, description: "The ID of the user" }
    },
    required: ["userId"]
  }
};

const getAirportWeatherTool: FunctionDeclaration = {
  name: "getAirportWeather",
  description: "Get current aviation weather (METAR) information for a specific airport or location.",
  parameters: {
    type: Type.OBJECT,
    properties: {
      location: { type: Type.STRING, description: "Airport code (ICAO/IATA) or city name (e.g. Banyuwangi, BWX, Jakarta)" }
    },
    required: ["location"]
  }
};

const searchProhibitedItemsTool: FunctionDeclaration = {
  name: "searchProhibitedItems",
  description: "Search for regulations regarding prohibited items (Barang Bawaan) like scissors, liquids, batteries, etc. Returns cabin/baggage status.",
  parameters: {
    type: Type.OBJECT,
    properties: {
      query: { type: Type.STRING, description: "The name of the item to search for (e.g. 'Gunting', 'Powerbank')" }
    },
    required: ["query"]
  }
};

const searchSOPTool: FunctionDeclaration = {
  name: "searchSOP",
  description: "Search for Standard Operating Procedures (SOP) documents.",
  parameters: {
    type: Type.OBJECT,
    properties: {
      query: { type: Type.STRING, description: "Keywords for the SOP (e.g. 'Patroli', 'X-Ray')" }
    },
    required: ["query"]
  }
};

// Map tool names to actual functions
const toolFunctions: Record<string, Function> = {
  getUserInfo: db.getUser,
  updateUserStatus: db.updateStatus,
  checkBalance: db.checkBalance,
  getAirportWeather: db.getAirportWeather,
  searchProhibitedItems: sheetService.searchItems,
  searchSOP: sheetService.searchSOP,
};

// --- Service Logic ---

export const initializeChat = async (): Promise<void> => {
  if (!process.env.API_KEY) {
    console.error("API_KEY is missing from environment variables");
    return;
  }

  // Initialize Sheet Data
  await sheetService.initialize();

  genAI = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  // Define the tool configuration
  const tools: Tool[] = [{
    functionDeclarations: [
      getUserInfoTool, 
      updateUserStatusTool, 
      checkBalanceTool, 
      getAirportWeatherTool,
      searchProhibitedItemsTool,
      searchSOPTool
    ]
  }];

  chatSession = genAI.chats.create({
    model: 'gemini-3-pro-preview',
    config: {
      systemInstruction: `You are the intelligent assistant for 'AVSEC BWX App' (Aviation Security Banyuwangi).
      
      Your Capabilities:
      1. **Prohibited Items**: Search regulations for items (Search 'Barang'). If found, format the result clearly using emoji (✅/❌) for Cabin and Baggage status.
      2. **SOP**: Search for Standard Operating Procedures. Provide the Title and a link if available.
      3. **Operations**: Check officer status, balance, and update status.
      4. **Weather**: Check METAR info.

      Guidelines:
      - When answering about 'Barang Bawaan', formatted strictly like this if data exists:
        **Nama Barang:** [Name]
        **Status:**
        - Cabin: [✅/❌ Status]
        - Bagasi: [✅/❌ Status]
        **Penjelasan:** [Explanation]
      - If multiple items match a search, list them briefly and ask the user to clarify.
      - Use Indonesian by default. be professional but friendly (WhatsApp style).
      `,
      tools: tools,
    },
  });
};

export const sendMessageStream = async function* (message: string) {
  if (!chatSession) {
    await initializeChat();
  }

  if (!chatSession) {
    throw new Error("Failed to initialize chat session.");
  }

  try {
    // Start the conversation
    let currentStream = await chatSession.sendMessageStream({ message });

    // Loop to handle potential function calls recursively
    while (true) {
      let toolCalls: any[] = [];
      
      // 1. Process the incoming stream
      for await (const chunk of currentStream) {
        const responseChunk = chunk as GenerateContentResponse;
        
        // If there is text, yield it immediately to the UI
        if (responseChunk.text) {
          yield responseChunk.text;
        }

        // Collect function calls if any
        if (responseChunk.functionCalls) {
          toolCalls.push(...responseChunk.functionCalls);
        }
      }

      // 2. If no tools were called, we are done
      if (toolCalls.length === 0) {
        break;
      }

      // 3. Execute all tools requested
      const functionResponses = await Promise.all(toolCalls.map(async (call) => {
        console.log(`[Gemini] Calling tool: ${call.name}`);
        const func = toolFunctions[call.name];
        let result;
        if (func) {
          try {
             const args = call.args as any;
             
             // Handle arguments based on tool name
             if (call.name === 'getAirportWeather') {
                result = await func(args.location);
             } else if (call.name === 'searchProhibitedItems' || call.name === 'searchSOP') {
                result = await func(args.query);
                // If empty result
                if (Array.isArray(result) && result.length === 0) {
                  result = "No matching records found in the database.";
                }
             } else {
                result = await func(args.userId || 'avsec_8821', args.status);
             }
          } catch (e) {
             console.error(e);
             result = { error: "Function execution failed" };
          }
        } else {
          result = { error: "Function not found" };
        }

        return {
          functionResponse: {
            name: call.name,
            response: { result }
          }
        };
      }));

      // 4. Send tool outputs back to the model and get the next response stream
      currentStream = await chatSession.sendMessageStream(functionResponses);
    }

  } catch (error) {
    console.error("Error interacting with Gemini:", error);
    yield "\n(Maaf, terjadi kesalahan sistem/jaringan)";
    throw error;
  }
};
