'use client';

import { useState, useRef, useEffect } from 'react';
import { MessageSquare, Send, Paperclip, Mic, Cpu, User, Loader2 } from 'lucide-react';
import { GoogleGenAI } from '@google/genai';

export default function ChatPage() {
  const [messages, setMessages] = useState<any[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [loadingAgentName, setLoadingAgentName] = useState('System');
  
  const [activeScene, setActiveScene] = useState<any>(null);
  const [agents, setAgents] = useState<any[]>([]);
  const [memories, setMemories] = useState<any[]>([]);
  const [isInitializing, setIsInitializing] = useState(true);
  const [initError, setInitError] = useState<string | null>(null);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const initializeChat = async () => {
      try {
        const [scenesRes, agentsRes, memoriesRes] = await Promise.all([
          fetch('/api/scenes'),
          fetch('/api/agents'),
          fetch('/api/memories')
        ]);
        
        if (!scenesRes.ok || !agentsRes.ok || !memoriesRes.ok) {
          throw new Error('Failed to fetch required data from server');
        }
        
        const scenesData = await scenesRes.json();
        const agentsData = await agentsRes.json();
        const memoriesData = await memoriesRes.json();
        
        const currentScene = scenesData.find((s: any) => s.active) || scenesData[0];
        setActiveScene(currentScene);
        setAgents(agentsData);
        setMemories(memoriesData);
        
        // Set initial welcome message
        if (currentScene) {
          setMessages([
            { 
              id: 1, 
              sender: 'System', 
              text: `Welcome to the ${currentScene.name} scene. Agents present: ${currentScene.agents.join(', ')}.`, 
              time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), 
              isUser: false, 
              isSystem: true,
              color: 'text-gray-400', 
              bg: 'bg-white/5', 
              border: 'border-white/10' 
            }
          ]);
        } else {
          setMessages([
            { 
              id: 1, 
              sender: 'System', 
              text: `No active scenes found. Please create a scene and assign agents before initiating chat.`, 
              time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), 
              isUser: false, 
              isSystem: true,
              color: 'text-red-400', 
              bg: 'bg-red-500/10', 
              border: 'border-red-500/30' 
            }
          ]);
        }
      } catch (err: any) {
        console.error('Failed to initialize chat:', err);
        setInitError(err.message || 'Failed to initialize chat');
      } finally {
        setIsInitializing(false);
      }
    };
    
    initializeChat();
  }, []);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const handleSend = async () => {
    if (!input.trim() || isLoading || !activeScene) return;
    
    const userText = input;
    const userMsg = { 
      id: Date.now(), 
      sender: 'You', 
      text: userText, 
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), 
      isUser: true 
    };
    
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);
    setLoadingAgentName('Orchestrator...');
    
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.NEXT_PUBLIC_GEMINI_API_KEY as string });
      
      const history = messages
        .filter(m => !m.isSystem)
        .map(m => `${m.sender}: ${m.text}`)
        .join('\n');
        
      // 1. Orchestrator: Decide which agent should respond
      const sceneAgents = agents.filter(a => activeScene.agents.includes(a.name));
      
      let respondingAgent = sceneAgents[0]; // Default to first agent
      
      if (sceneAgents.length > 1) {
        const orchestratorPrompt = `You are the Orchestrator of a chat room called "${activeScene.name}".
The following agents are in the room:
${sceneAgents.map(a => `- ${a.name} (${a.role}): ${a.personality}`).join('\n')}

Recent conversation:
${history}
You: ${userText}

Based on the user's last message, which agent is best suited to respond?
Reply with ONLY the exact name of the agent (e.g., ${sceneAgents[0].name}).`;

        const orchestratorResponse = await ai.models.generateContent({
          model: 'gemini-3-flash-preview',
          contents: orchestratorPrompt,
        });
        
        const chosenName = orchestratorResponse.text?.trim();
        const foundAgent = sceneAgents.find(a => a.name.toLowerCase() === chosenName?.toLowerCase());
        if (foundAgent) {
          respondingAgent = foundAgent;
        }
      }
      
      if (!respondingAgent) {
        throw new Error("No agents available in this scene.");
      }

      setLoadingAgentName(`${respondingAgent.name} (${respondingAgent.role})`);

      // 2. Generate response from the chosen agent
      const relevantMemories = memories
        .filter(m => m.access.includes(respondingAgent.name) || m.access.includes('System'))
        .map(m => `- ${m.title}: ${m.content}`)
        .join('\n');
        
      const prompt = `Here is the conversation history in the "${activeScene.name}" scene:\n${history}\n\nYou: ${userText}\n\nRespond to the user as ${respondingAgent.name}.`;
      
      const systemInstruction = `${respondingAgent.systemPrompt}
      
IMPORTANT MEMORIES FROM THE VAULT:
${relevantMemories || 'No specific memories found.'}

Always adhere to these memories when responding. You have the ability to save important information to the Memory Vault using the saveMemory tool. Use it when the user asks you to remember something or when you learn a crucial fact about the user.`;

      const saveMemoryDeclaration = {
        name: "saveMemory",
        description: "Save an important piece of information or preference to the Memory Vault.",
        parameters: {
          type: "OBJECT",
          properties: {
            title: {
              type: "STRING",
              description: "A short, descriptive title for the memory (e.g., 'User Diet', 'Project Idea').",
            },
            content: {
              type: "STRING",
              description: "The detailed content of the memory to be saved.",
            },
            type: {
              type: "STRING",
              description: "The category of the memory (e.g., 'Preference', 'Fact', 'Idea').",
            }
          },
          required: ["title", "content", "type"],
        },
      };

      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt,
        config: {
          systemInstruction: systemInstruction,
          tools: [{ functionDeclarations: [saveMemoryDeclaration as any] }],
        }
      });
      
      let finalResponseText = response.text;

      // Check for function calls
      if (response.functionCalls && response.functionCalls.length > 0) {
        const call = response.functionCalls[0];
        if (call.name === "saveMemory") {
          const args = call.args as any;
          setLoadingAgentName(`Saving memory: ${args.title}...`);
          
          try {
            const memRes = await fetch('/api/memories', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                title: args.title,
                content: args.content,
                type: args.type,
                access: [respondingAgent.name, 'System'],
                icon: 'Database'
              })
            });
            
            if (memRes.ok) {
              const savedMem = await memRes.json();
              setMemories(prev => [...prev, savedMem]);
              finalResponseText = `I have saved that to the Memory Vault under "${args.title}".`;
            } else {
              finalResponseText = `I tried to save that to the Memory Vault, but encountered an error.`;
            }
          } catch (e) {
            console.error("Error saving memory via tool:", e);
            finalResponseText = `I tried to save that to the Memory Vault, but encountered an error.`;
          }
        }
      }

      if (finalResponseText) {
        // Assign colors based on agent index for variety
        const colorIndex = agents.findIndex(a => a.name === respondingAgent.name) % 3;
        const colors = [
          { color: 'text-blue-400', bg: 'bg-blue-500/10', border: 'border-blue-500/30' },
          { color: 'text-purple-400', bg: 'bg-purple-500/10', border: 'border-purple-500/30' },
          { color: 'text-emerald-400', bg: 'bg-emerald-500/10', border: 'border-emerald-500/30' }
        ];
        const agentStyle = colors[colorIndex];

        const agentMsg = { 
          id: Date.now() + 1, 
          sender: `${respondingAgent.name} (${respondingAgent.role})`, 
          text: finalResponseText, 
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), 
          isUser: false, 
          ...agentStyle
        };
        setMessages(prev => [...prev, agentMsg]);
      }
    } catch (error) {
      console.error('Error calling Gemini API:', error);
      const errorMsg = { 
        id: Date.now() + 1, 
        sender: 'System', 
        text: 'Error connecting to the core engine. Please check your API key or try again.', 
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), 
        isUser: false, 
        isSystem: true,
        color: 'text-red-400', 
        bg: 'bg-red-500/10', 
        border: 'border-red-500/30' 
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  if (isInitializing) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <Loader2 size={32} className="animate-spin text-cyan-400" />
      </div>
    );
  }

  if (initError) {
    return (
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="bg-red-500/10 border border-red-500/30 text-red-400 p-6 rounded-2xl max-w-md text-center">
          <h2 className="font-display font-bold text-xl mb-2">Initialization Failed</h2>
          <p className="text-sm mb-4">{initError}</p>
          <button 
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-red-500/20 hover:bg-red-500/30 rounded-lg transition-colors"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col">
      <header className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-6 shrink-0">
        <div>
          <h1 className="text-3xl md:text-4xl font-display font-bold tracking-tight mb-2 text-glow">Coordination Chat</h1>
          <p className="text-cyan-400/80 font-mono text-xs md:text-sm uppercase tracking-widest">[ SYS.OP ] Scene: {activeScene?.name || 'None'} (Active)</p>
        </div>
        <div className="flex items-center gap-2">
          {activeScene?.agents.map((agentName: string, idx: number) => (
            <div key={idx} className="w-8 h-8 rounded-none bg-black/40 border border-cyan-500/50 flex items-center justify-center text-cyan-400 text-xs font-bold font-mono shadow-[0_0_10px_rgba(6,182,212,0.2)]" title={agentName}>
              {agentName.charAt(0)}
            </div>
          ))}
        </div>
      </header>

      <div className="flex-1 glass-panel tech-border border border-cyan-900/40 flex flex-col overflow-hidden relative">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-cyan-500/0 via-cyan-500/50 to-cyan-500/0 opacity-50" />
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {messages.map((msg) => {
            if (msg.isSystem) {
              return (
                <div key={msg.id} className="flex justify-center my-4">
                  <div className={`bg-black/40 border border-cyan-900/40 ${msg.color || 'text-cyan-400/60'} text-xs font-mono px-4 py-2 rounded-none uppercase tracking-widest`}>
                    [{msg.time}] {msg.text}
                  </div>
                </div>
              );
            }

            return (
              <div key={msg.id} className={`flex gap-4 ${msg.isUser ? 'flex-row-reverse' : 'flex-row'}`}>
                <div className={`w-10 h-10 rounded-none flex items-center justify-center shrink-0 border ${msg.isUser ? 'bg-cyan-500/10 border-cyan-500/50 text-cyan-400 shadow-[0_0_10px_rgba(6,182,212,0.2)]' : `${msg.bg} ${msg.border} ${msg.color} shadow-[0_0_10px_currentColor]`}`}>
                  {msg.isUser ? <User size={20} /> : <Cpu size={20} />}
                </div>
                
                <div className={`flex flex-col ${msg.isUser ? 'items-end' : 'items-start'} max-w-[80%]`}>
                  <div className="flex items-center gap-2 mb-1">
                    <span className={`text-[10px] font-mono uppercase tracking-widest ${msg.isUser ? 'text-cyan-400' : msg.color}`}>{msg.sender}</span>
                    <span className="text-[10px] text-cyan-400/40 font-mono">{msg.time}</span>
                  </div>
                  
                  <div className={`p-4 rounded-none font-mono text-sm leading-relaxed ${msg.isUser ? 'bg-cyan-900/20 border border-cyan-500/30 text-cyan-50' : `${msg.bg} ${msg.border} text-white`}`}>
                    {msg.text}
                  </div>
                </div>
              </div>
            );
          })}
          
          {isLoading && (
            <div className="flex gap-4 flex-row">
              <div className="w-10 h-10 rounded-none flex items-center justify-center shrink-0 border bg-black/40 border-cyan-900/40 text-cyan-400/60">
                <Cpu size={20} />
              </div>
              <div className="flex flex-col items-start max-w-[80%]">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-[10px] font-mono uppercase tracking-widest text-cyan-400/60">{loadingAgentName}</span>
                </div>
                <div className="p-4 rounded-none bg-black/40 border border-cyan-900/40 text-cyan-400/80 flex gap-2 items-center h-[52px]">
                  <Loader2 size={16} className="animate-spin" />
                  <span className="font-mono text-xs uppercase tracking-widest">Processing...</span>
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        <div className="p-4 border-t border-cyan-900/40 bg-black/60">
          <div className="flex items-center gap-2">
            <button className="p-3 text-cyan-400/60 hover:text-cyan-400 transition-colors rounded-none hover:bg-cyan-900/20 border border-transparent hover:border-cyan-900/40">
              <Paperclip size={20} />
            </button>
            <div className="flex-1 relative">
              <input 
                type="text" 
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                placeholder="Transmit message to scene..." 
                disabled={isLoading || !activeScene}
                className="w-full bg-black/40 border border-cyan-900/40 rounded-none pl-4 pr-12 py-3 text-sm focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/50 transition-all text-white placeholder:text-cyan-900/60 disabled:opacity-50 font-mono"
              />
              <button className="absolute right-3 top-1/2 -translate-y-1/2 text-cyan-400/60 hover:text-cyan-400 transition-colors">
                <Mic size={18} />
              </button>
            </div>
            <button 
              onClick={handleSend}
              disabled={isLoading || !input.trim() || !activeScene}
              className="p-3 bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-400 border border-cyan-500/50 rounded-none transition-all shadow-[0_0_10px_rgba(6,182,212,0.2)] hover:shadow-[0_0_20px_rgba(6,182,212,0.4)] disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Send size={20} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
