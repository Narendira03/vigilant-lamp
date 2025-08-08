import React, { useEffect, useState } from "react";
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { 
  Play, 
  Pause, 
  SkipForward, 
  Square, 
  RotateCcw, 
  Music, 
  Server, 
  User, 
  Bot,
  CheckCircle,
  XCircle,
  Loader2
} from 'lucide-react';

const App = () => {
  const [config, setConfig] = useState({ api_base: "", userId: "", botId: "" });
  const [query, setQuery] = useState("");
  const [response, setResponse] = useState("");
  const [health, setHealth] = useState(null); // null | true | false
  const [loading, setLoading] = useState(true);
  const [commandLoading, setCommandLoading] = useState(false);

  // Load config from URL or localStorage
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const api_base =
      urlParams.get("api_base") || localStorage.getItem("api_base");
    const userId = urlParams.get("userId") || localStorage.getItem("userId");
    const botId = urlParams.get("botId") || localStorage.getItem("botId");

    if (api_base && userId && botId) {
      localStorage.setItem("api_base", api_base);
      localStorage.setItem("userId", userId);
      localStorage.setItem("botId", botId);
      setConfig({ api_base, userId, botId });

      // Perform health check
      fetchHealth(api_base);
    } else {
      setHealth(false);
      setLoading(false);
      toast.error("Missing configuration parameters. Please provide api_base, userId, and botId.");
    }
  }, []);

  const fetchHealth = async (apiBaseUrl) => {
    try {
      const res = await fetch(`${apiBaseUrl}/health`, {
        headers: {
          Accept: "application/json",
          Origin: "https://www.ssrr.tech",
          Referer: "https://www.ssrr.tech/",
        },
      });

      if (res.ok) {
        const data = await res.json();
        if (data.status === "ok" || data.health === "ok") {
          setHealth(true);
          toast.success("✅ Connected to Discord Bot API", {
            position: "top-right",
            autoClose: 3000,
          });
        } else {
          setHealth(false);
          toast.error("❌ API health check failed");
        }
      } else {
        setHealth(false);
        toast.error("❌ Failed to connect to API");
      }
    } catch (err) {
      setHealth(false);
      toast.error(`❌ Connection error: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const sendCommand = async (endpoint, body = {}) => {
    setCommandLoading(true);
    try {
      const res = await fetch(`${config.api_base}/${endpoint}`, {
        method: "POST",
        headers: {
          Accept: "*/*",
          "Content-Type": "application/json",
          Origin: "https://www.ssrr.tech",
          Referer: "https://www.ssrr.tech/",
        },
        body: JSON.stringify({
          userId: config.userId,
          botId: config.botId,
          ...body,
        }),
      });

      const data = await res.json();
      setResponse(JSON.stringify(data, null, 2));
      
      // Show success toast with action-specific message
      const actionMessages = {
        play: `🎵 Playing: ${query || 'music'}`,
        pause: "⏸️ Music paused",
        resume: "▶️ Music resumed", 
        skip: "⏭️ Skipped to next track",
        stop: "⏹️ Music stopped"
      };
      
      toast.success(actionMessages[endpoint] || `✅ Command ${endpoint} executed`, {
        position: "top-right",
        autoClose: 2000,
      });
      
    } catch (err) {
      const errorMsg = `❌ Error: ${err.message}`;
      setResponse(errorMsg);
      toast.error(errorMsg, {
        position: "top-right",
        autoClose: 4000,
      });
    } finally {
      setCommandLoading(false);
    }
  };

  const resetConfig = () => {
    localStorage.clear();
    toast.info("🔄 Configuration reset. Reloading...", {
      position: "top-center",
      autoClose: 1500,
    });
    setTimeout(() => {
      window.location.reload();
    }, 1500);
  };

  const StatusBadge = ({ status }) => {
    if (status === true) {
      return (
        <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-green-900/30 text-green-400 border border-green-500/30">
          <CheckCircle className="w-4 h-4 mr-2" />
          Connected
        </span>
      );
    }
    if (status === false) {
      return (
        <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-red-900/30 text-red-400 border border-red-500/30">
          <XCircle className="w-4 h-4 mr-2" />
          Disconnected
        </span>
      );
    }
    return (
      <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-yellow-900/30 text-yellow-400 border border-yellow-500/30">
        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
        Checking...
      </span>
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 animate-spin text-blue-500 mx-auto mb-4" />
          <p className="text-slate-300 text-lg">Loading Discord Bot Controller...</p>
        </div>
      </div>
    );
  }

  if (!health) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4">
        <div className="bg-slate-800 border border-slate-700 rounded-2xl p-8 max-w-md w-full shadow-2xl">
          <div className="text-center">
            <XCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-white mb-4">Connection Failed</h2>
            <p className="text-slate-300 mb-6">
              Unable to connect to the Discord Bot API. Please check your configuration or try again later.
            </p>
            <button
              onClick={resetConfig}
              className="inline-flex items-center px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-xl transition-colors duration-200"
            >
              <RotateCcw className="w-5 h-5 mr-2" />
              Reset Configuration
            </button>
          </div>
        </div>
        <ToastContainer theme="dark" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-900 text-white p-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl mb-4">
            <Music className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent mb-2">
            Discord Music Bot Controller
          </h1>
          <p className="text-slate-400">Control your Discord music bot with ease</p>
        </div>

        {/* Status Card */}
        <div className="bg-slate-800 border border-slate-700 rounded-2xl p-6 mb-6 shadow-xl">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-white">Connection Status</h2>
            <StatusBadge status={health} />
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
            <div className="flex items-center space-x-3 p-3 bg-slate-700/50 rounded-xl">
              <Server className="w-5 h-5 text-blue-400" />
              <div>
                <p className="text-xs text-slate-400">API Base</p>
                <p className="font-mono text-sm text-white truncate">{config.api_base}</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-3 p-3 bg-slate-700/50 rounded-xl">
              <User className="w-5 h-5 text-green-400" />
              <div>
                <p className="text-xs text-slate-400">User ID</p>
                <p className="font-mono text-sm text-white">{config.userId}</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-3 p-3 bg-slate-700/50 rounded-xl">
              <Bot className="w-5 h-5 text-purple-400" />
              <div>
                <p className="text-xs text-slate-400">Bot ID</p>
                <p className="font-mono text-sm text-white">{config.botId}</p>
              </div>
            </div>
          </div>
          
          <button
            onClick={resetConfig}
            className="inline-flex items-center px-4 py-2 bg-slate-700 hover:bg-slate-600 text-slate-300 rounded-lg transition-colors duration-200 text-sm"
          >
            <RotateCcw className="w-4 h-4 mr-2" />
            Reset Configuration
          </button>
        </div>

        {/* Music Controls Card */}
        <div className="bg-slate-800 border border-slate-700 rounded-2xl p-6 mb-6 shadow-xl">
          <h2 className="text-xl font-semibold text-white mb-4">Music Controls</h2>
          
          {/* Search Input */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-slate-300 mb-2">
              Song Query
            </label>
            <input
              type="text"
              placeholder="Enter song name, artist, or YouTube URL..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full px-4 py-3 bg-slate-700 border border-slate-600 rounded-xl text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
              disabled={commandLoading}
            />
          </div>

          {/* Control Buttons */}
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
            <button
              onClick={() => sendCommand("play", { query })}
              disabled={commandLoading || !query.trim()}
              className="inline-flex items-center justify-center px-4 py-3 bg-green-600 hover:bg-green-700 disabled:bg-slate-600 disabled:text-slate-400 text-white font-medium rounded-xl transition-all duration-200 transform hover:scale-[1.02] active:scale-[0.98]"
            >
              {commandLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Play className="w-5 h-5 mr-2" />}
              Play
            </button>
            
            <button
              onClick={() => sendCommand("pause")}
              disabled={commandLoading}
              className="inline-flex items-center justify-center px-4 py-3 bg-yellow-600 hover:bg-yellow-700 disabled:bg-slate-600 disabled:text-slate-400 text-white font-medium rounded-xl transition-all duration-200 transform hover:scale-[1.02] active:scale-[0.98]"
            >
              <Pause className="w-5 h-5 mr-2" />
              Pause
            </button>
            
            <button
              onClick={() => sendCommand("resume")}
              disabled={commandLoading}
              className="inline-flex items-center justify-center px-4 py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-600 disabled:text-slate-400 text-white font-medium rounded-xl transition-all duration-200 transform hover:scale-[1.02] active:scale-[0.98]"
            >
              <Play className="w-5 h-5 mr-2" />
              Resume
            </button>
            
            <button
              onClick={() => sendCommand("skip")}
              disabled={commandLoading}
              className="inline-flex items-center justify-center px-4 py-3 bg-purple-600 hover:bg-purple-700 disabled:bg-slate-600 disabled:text-slate-400 text-white font-medium rounded-xl transition-all duration-200 transform hover:scale-[1.02] active:scale-[0.98]"
            >
              <SkipForward className="w-5 h-5 mr-2" />
              Skip
            </button>
            
            <button
              onClick={() => sendCommand("stop")}
              disabled={commandLoading}
              className="inline-flex items-center justify-center px-4 py-3 bg-red-600 hover:bg-red-700 disabled:bg-slate-600 disabled:text-slate-400 text-white font-medium rounded-xl transition-all duration-200 transform hover:scale-[1.02] active:scale-[0.98]"
            >
              <Square className="w-5 h-5 mr-2" />
              Stop
            </button>
          </div>
        </div>

        {/* Response Card */}
        {response && (
          <div className="bg-slate-800 border border-slate-700 rounded-2xl p-6 shadow-xl">
            <h2 className="text-xl font-semibold text-white mb-4">API Response</h2>
            <div className="bg-slate-900 border border-slate-600 rounded-xl p-4 overflow-auto">
              <pre className="text-sm text-slate-300 whitespace-pre-wrap font-mono">
                {response}
              </pre>
            </div>
          </div>
        )}
      </div>

      {/* Toast Container */}
      <ToastContainer
        position="top-right"
        autoClose={3000}
        hideProgressBar={false}
        newestOnTop
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="dark"
        toastClassName="bg-slate-800 border border-slate-700"
        progressClassName="bg-gradient-to-r from-blue-500 to-purple-600"
      />
    </div>
  );
};

export default App;