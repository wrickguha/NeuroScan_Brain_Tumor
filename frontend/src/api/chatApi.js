import axiosInstance from './axiosInstance';
import { getChatMessages, saveChatMessages } from './mockDb';

const USE_MOCK = import.meta.env.VITE_USE_MOCK !== 'false';

const delay = (ms = 1000) => new Promise(resolve => setTimeout(resolve, ms));

const generateBotResponse = (text) => {
  const query = text.toLowerCase();
  
  if (query.includes('glioma')) {
    return 'A **Glioma** is a common type of tumor originating in the glial cells, which support and protect neurons in the brain. They are categorized into grades I through IV. Glioblastoma Multiforme (GBM) is grade IV and highly aggressive. Clinical management typically involves maximal safe surgical resection, followed by radiotherapy and chemotherapy (Temozolomide).';
  }
  
  if (query.includes('meningioma')) {
    return 'A **Meningioma** is a tumor that arises from the meninges—the membranes that surround the brain and spinal cord. Most meningiomas (about 80%) are benign (Grade I) and slow-growing. If they are asymptomatic, they are often monitored with active surveillance. If they cause mass effect or symptoms (like headaches or visual changes), surgical resection or stereotactic radiosurgery is typically recommended.';
  }
  
  if (query.includes('pituitary')) {
    return 'A **Pituitary Adenoma** is a benign tumor of the pituitary gland, located at the base of the brain. They can be secretory (producing hormones like prolactin or growth hormone) or non-secretory. As they grow, they may compress the optic chiasm, leading to visual field deficits (bitemporal hemianopsia). Treatments include medication (e.g., dopamine agonists for prolactinomas) or transsphenoidal endoscopic surgery.';
  }

  if (query.includes('accuracy') || query.includes('confidence') || query.includes('work')) {
    return 'Our AI Classification engine uses a Deep Convolutional Neural Network (CNN) architecture (VGG16 / ResNet50 equivalent) trained on public datasets (like Figshare and BraTS). The confidence score indicates the model\'s softmax probability output for the classified category. Please note that this is an educational decision-support tool and should always be clinically validated by a certified neuroradiologist.';
  }

  if (query.includes('treatment') || query.includes('surgery') || query.includes('cure')) {
    return 'Brain tumor treatments depend heavily on the tumor type, grade, size, and location. Common interventions include:\n\n1. **Surgical Resection**: Removing as much of the tumor as safely possible.\n2. **Radiation Therapy**: Utilizing high-energy beams to destroy tumor cells (e.g., CyberKnife, Proton beam).\n3. **Chemotherapy**: Cytotoxic drugs targeted at dividing cells.\n4. **Targeted / Immunotherapy**: Modern molecular therapies targeting specific cell pathways.';
  }

  if (query.includes('hello') || query.includes('hi') || query.includes('hey')) {
    return 'Hello! I\'m your Brain Tumor AI assistant. I can explain different brain tumor classifications (Glioma, Meningioma, Pituitary Adenoma), discuss typical findings, clarify how the AI works, or guide you through the MRI comparison module. What would you like to know?';
  }

  return 'I understand you are asking about brain tumors. This system classifies MRI scans into **Glioma**, **Meningioma**, **Pituitary Adenoma**, or **Normal (No Tumor)**. Let me know if you would like specific clinical descriptions, treatment pathways, or details on how to use the upload and compare tools.';
};

export const chatApi = {
  getHistory: async () => {
    if (USE_MOCK) {
      await delay(300);
      return getChatMessages();
    } else {
      const response = await axiosInstance.get('/chat');
      return response.data;
    }
  },

  sendMessage: async (text) => {
    if (USE_MOCK) {
      const messages = getChatMessages();
      
      // Add User Message
      const userMessage = {
        id: `msg-${Date.now()}-u`,
        sender: 'user',
        text,
        timestamp: new Date().toISOString()
      };
      messages.push(userMessage);
      saveChatMessages(messages);

      // Processing Delay
      await delay(1200);

      // Add Bot Message
      const botResponseText = generateBotResponse(text);
      const botMessage = {
        id: `msg-${Date.now()}-b`,
        sender: 'bot',
        text: botResponseText,
        timestamp: new Date().toISOString()
      };
      
      messages.push(botMessage);
      saveChatMessages(messages);

      return botMessage;
    } else {
      const response = await axiosInstance.post('/chat', { message: text });
      return response.data;
    }
  },

  clearHistory: async () => {
    if (USE_MOCK) {
      await delay(200);
      const initialChat = [
        {
          id: 'msg-0',
          sender: 'bot',
          text: 'Hello! I am your AI Brain Tumor Assistant. How can I help you analyze scan details or answer general neuro-radiology questions today?',
          timestamp: new Date().toISOString()
        }
      ];
      saveChatMessages(initialChat);
      return initialChat;
    } else {
      const response = await axiosInstance.delete('/chat');
      return response.data;
    }
  }
};
