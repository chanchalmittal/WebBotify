import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

function generateChatbotScript(chatbotId: string, chatbot: any) {
  return `
(function() {
  // Chatbot configuration
  const CHATBOT_CONFIG = {
    id: '${chatbotId}',
    welcomeMessage: '${chatbot.welcome_message || 'Hello! How can I help you today?'}',
    themeColor: '${chatbot.theme_color || '#3B82F6'}',
    apiUrl: '${process.env.NEXTAUTH_URL || 'http://localhost:3000'}/api/chat'
  };

  // Create chatbot widget
  function createChatbotWidget() {
    // Check if widget already exists
    if (document.getElementById('webbotify-widget')) return;

    // Create widget container
    const widget = document.createElement('div');
    widget.id = 'webbotify-widget';
    widget.style.cssText = \`
      position: fixed;
      bottom: 20px;
      right: 20px;
      z-index: 10000;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    \`;

    // Create chat button
    const chatButton = document.createElement('button');
    chatButton.id = 'webbotify-chat-button';
    chatButton.innerHTML = '💬';
    chatButton.style.cssText = \`
      width: 60px;
      height: 60px;
      border-radius: 50%;
      background-color: \${CHATBOT_CONFIG.themeColor};
      color: white;
      border: none;
      font-size: 24px;
      cursor: pointer;
      box-shadow: 0 4px 12px rgba(0,0,0,0.3);
      transition: transform 0.2s ease;
    \`;

    // Create chat window
    const chatWindow = document.createElement('div');
    chatWindow.id = 'webbotify-chat-window';
    chatWindow.style.cssText = \`
      position: absolute;
      bottom: 80px;
      right: 0;
      width: 350px;
      height: 500px;
      background: white;
      border-radius: 12px;
      box-shadow: 0 8px 24px rgba(0,0,0,0.2);
      display: none;
      flex-direction: column;
      overflow: hidden;
    \`;

    // Chat header
    const chatHeader = document.createElement('div');
    chatHeader.style.cssText = \`
      background-color: \${CHATBOT_CONFIG.themeColor};
      color: white;
      padding: 16px;
      font-weight: 600;
      font-size: 16px;
    \`;
    chatHeader.textContent = '${chatbot.name || 'Assistant'}';

    // Chat messages container
    const messagesContainer = document.createElement('div');
    messagesContainer.id = 'webbotify-messages';
    messagesContainer.style.cssText = \`
      flex: 1;
      overflow-y: auto;
      padding: 16px;
      background: #f9fafb;
    \`;

    // Add welcome message
    const welcomeMessage = document.createElement('div');
    welcomeMessage.style.cssText = \`
      background: \${CHATBOT_CONFIG.themeColor};
      color: white;
      padding: 12px;
      border-radius: 12px;
      margin-bottom: 12px;
      max-width: 80%;
    \`;
    welcomeMessage.textContent = CHATBOT_CONFIG.welcomeMessage;
    messagesContainer.appendChild(welcomeMessage);

    // Chat input container
    const inputContainer = document.createElement('div');
    inputContainer.style.cssText = \`
      padding: 16px;
      background: white;
      border-top: 1px solid #e5e7eb;
      display: flex;
      gap: 8px;
    \`;

    // Chat input
    const chatInput = document.createElement('input');
    chatInput.type = 'text';
    chatInput.placeholder = 'Type your message...';
    chatInput.style.cssText = \`
      flex: 1;
      padding: 12px;
      border: 1px solid #d1d5db;
      border-radius: 8px;
      outline: none;
      font-size: 14px;
    \`;

    // Send button
    const sendButton = document.createElement('button');
    sendButton.innerHTML = '➤';
    sendButton.style.cssText = \`
      padding: 12px 16px;
      background-color: \${CHATBOT_CONFIG.themeColor};
      color: white;
      border: none;
      border-radius: 8px;
      cursor: pointer;
      font-size: 16px;
    \`;

    // Assemble chat window
    chatWindow.appendChild(chatHeader);
    chatWindow.appendChild(messagesContainer);
    inputContainer.appendChild(chatInput);
    inputContainer.appendChild(sendButton);
    chatWindow.appendChild(inputContainer);

    // Assemble widget
    widget.appendChild(chatButton);
    widget.appendChild(chatWindow);
    document.body.appendChild(widget);

    // Event listeners
    chatButton.addEventListener('click', function() {
      const isVisible = chatWindow.style.display === 'flex';
      chatWindow.style.display = isVisible ? 'none' : 'flex';
      if (!isVisible) {
        chatInput.focus();
      }
    });

    // Handle hover effects
    chatButton.addEventListener('mouseenter', function() {
      this.style.transform = 'scale(1.1)';
    });

    chatButton.addEventListener('mouseleave', function() {
      this.style.transform = 'scale(1)';
    });

    // Handle sending messages
    function sendMessage() {
      const message = chatInput.value.trim();
      if (!message) return;

      // Add user message to chat
      addMessage(message, 'user');
      chatInput.value = '';

      // Add typing indicator
      const typingIndicator = addMessage('Typing...', 'bot', true);

      // Send to API
      fetch(CHATBOT_CONFIG.apiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          chatbotId: CHATBOT_CONFIG.id,
          message: message
        })
      })
      .then(response => response.json())
      .then(data => {
        // Remove typing indicator
        typingIndicator.remove();
        
        // Add bot response
        addMessage(data.response || 'Sorry, I could not understand that.', 'bot');
      })
      .catch(error => {
        // Remove typing indicator
        typingIndicator.remove();
        
        // Add error message
        addMessage('Sorry, there was an error processing your message.', 'bot');
      });
    }

    function addMessage(text, sender, isTyping = false) {
      const messageDiv = document.createElement('div');
      messageDiv.style.cssText = \`
        margin-bottom: 12px;
        max-width: 80%;
        \${sender === 'user' ? 'margin-left: auto; text-align: right;' : ''}
      \`;

      const messageBubble = document.createElement('div');
      messageBubble.style.cssText = \`
        padding: 12px;
        border-radius: 12px;
        font-size: 14px;
        \${sender === 'user' 
          ? 'background: #374151; color: white;' 
          : 'background: white; color: #374151; border: 1px solid #e5e7eb;'
        }
        \${isTyping ? 'opacity: 0.7;' : ''}
      \`;
      messageBubble.textContent = text;

      messageDiv.appendChild(messageBubble);
      messagesContainer.appendChild(messageDiv);
      messagesContainer.scrollTop = messagesContainer.scrollHeight;

      return messageDiv;
    }

    sendButton.addEventListener('click', sendMessage);
    chatInput.addEventListener('keypress', function(e) {
      if (e.key === 'Enter') {
        sendMessage();
      }
    });
  }

  // Initialize when DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', createChatbotWidget);
  } else {
    createChatbotWidget();
  }
})();
  `;
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ chatbotId: string }> }
) {
  try {
    const { chatbotId } = await params;

    // Fetch chatbot configuration
    const { data: chatbot, error } = await supabase
      .from('chatbots')
      .select('*')
      .eq('id', chatbotId)
      .eq('is_trained', true)
      .single();

    if (error || !chatbot) {
      return new NextResponse('Chatbot not found', { status: 404 });
    }

    const script = generateChatbotScript(chatbotId, chatbot);

    return new NextResponse(script, {
      headers: {
        'Content-Type': 'application/javascript',
        'Cache-Control': 'public, max-age=300', // Cache for 5 minutes
      },
    });

  } catch (error) {
    console.error('Embed script error:', error);
    return new NextResponse('Internal server error', { status: 500 });
  }
}