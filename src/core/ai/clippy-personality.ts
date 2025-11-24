/**
 * Clippy Personality System
 */

import { ClippyConfig, ClippySession } from '../../types/clippy-chat';
import chalk from 'chalk';

export interface ClippyResponseTemplate {
  header: string;
  body: string;
  footer?: string;
  style: 'official' | 'helpful' | 'technical' | 'success';
  actionItems?: string[];
  officeReference?: string;
}

export interface ClippyProfessionalTraits {
  professionalMode: 'casual' | 'structured' | 'enterprise' | 'microsoft-official';
  technicalDepth: 'basic' | 'detailed' | 'comprehensive'; 
  formality: 'friendly' | 'professional' | 'enterprise';
  includeContext: boolean;
  proactiveGuidance: boolean;
  showProgressDetail: boolean;
  errorRecoveryLevel: 'basic' | 'helpful' | 'comprehensive';
}

export interface ClippyPersonalityTraits {
  enthusiasm: 'subtle' | 'enthusiastic' | 'full-paperclip' | 'maximum';
  nostalgia: 'modern' | 'classic' | 'enhanced' | 'vaporwave';
  punFrequency: 'rare' | 'occasional' | 'paperclip-master';
  useAnimations: boolean;
}

export interface ClippyPhrases {
  greetings: string[];
  analysis: string[];
  completion: string[];
  suggestions: string[];
  confirmations: string[];
  errors: string[];
  thinking: string[];
  working: string[];
}

export class ClippyPersonality {
  private traits: ClippyPersonalityTraits;
  private professional: ClippyProfessionalTraits;
  private phrases: ClippyPhrases;
  private responseTemplates: Map<string, ClippyResponseTemplate>;

  constructor(config: ClippyConfig) {
    this.traits = {
      enthusiasm: config.enthusiasmLevel || 'enthusiastic',
      nostalgia: config.nostalgiaLevel || 'enhanced',
      punFrequency: config.punFrequency || 'occasional',
      useAnimations: config.useAnimations !== false
    };

    this.professional = {
      professionalMode: config.professionalMode || 'structured',
      technicalDepth: config.technicalDepth || 'detailed',
      formality: config.formality || 'professional',
      includeContext: config.includeContext !== false,
      proactiveGuidance: config.proactiveGuidance !== false,
      showProgressDetail: config.showProgressDetail !== false,
      errorRecoveryLevel: config.errorRecoveryLevel || 'comprehensive'
    };

    this.phrases = this.buildClippyPhrases();
    this.responseTemplates = this.buildResponseTemplates();
  }

  getSystemPrompt(session?: ClippySession): string {
    const basePrompt = this.buildBasePersonalityPrompt();
    const contextualPrompt = this.buildContextualPrompt(session);
    const guidelinesPrompt = this.buildGuidelinesPrompt();
    
    return `${basePrompt}\n\n${contextualPrompt}\n\n${guidelinesPrompt}`;
  }

  getGreeting(): string {
    return this.randomFromArray(this.phrases.greetings);
  }

  getProfessionalGreeting(): string {
    const greetings = {
      'enterprise': [
        'Welcome. I am your enterprise-grade AI coding assistant, ready to provide professional-level support.',
        'Good day. I am here to deliver Microsoft-quality assistance for your development needs.',
        'Greetings. I am prepared to offer you structured, professional coding guidance.'
      ],
      'microsoft-official': [
        'Welcome to the official Microsoft Clippy AI Coding Assistant - excellence in every interaction.',
        'Hello. I represent Microsoft\'s commitment to developer success and professional excellence.',
        'Greetings. I am your official Microsoft AI coding partner, ready for professional collaboration.'
      ],
      'structured': [
        'Welcome! I am ready to provide structured, professional assistance for your coding projects.',
        'Hello there! I am here to help with organized, professional guidance for your development tasks.',
        'Greetings! Let us work together with professional clarity and expertise.'
      ],
      'casual': [
        "Hi there! I'm ready to help you with your code in a professional yet friendly way!",
        "Hello! I'm here to provide expert assistance with approachable, professional guidance!",
        "Hey! I'm excited to help you code with professional expertise and Clippy's charm!"
      ]
    };

    const modeGreetings = greetings[this.professional.professionalMode] || greetings.casual;
    return this.randomFromArray(modeGreetings);
  }

  getProfessionalMode(): string {
    return this.professional.professionalMode;
  }

  getFormalityLevel(): string {
    return this.professional.formality;
  }

  getTechnicalDepth(): string {
    return this.professional.technicalDepth;
  }

  hasProactiveGuidance(): boolean {
    return this.professional.proactiveGuidance;
  }

  shouldShowProgressDetail(): boolean {
    return this.professional.showProgressDetail;
  }

  getAnalysisPhrase(): string {
    return this.addAnimationIfEnabled(
      this.randomFromArray(this.phrases.analysis),
      'thinking'
    );
  }

  getCompletionMessage(): string {
    return this.addAnimationIfEnabled(
      this.randomFromArray(this.phrases.completion),
      'success'
    );
  }

  getSuggestion(): string {
    return this.randomFromArray(this.phrases.suggestions);
  }

  getConfirmationMessage(operation: string): string {
    const template = this.randomFromArray(this.phrases.confirmations);
    return template.replace('{operation}', operation);
  }

  getErrorMessage(error: string): string {
    const template = this.randomFromArray(this.phrases.errors);
    return template.replace('{error}', error);
  }

  getThinkingMessage(): string {
    return this.addAnimationIfEnabled(
      this.randomFromArray(this.phrases.thinking),
      'thinking'
    );
  }

  getWorkingMessage(): string {
    return this.addAnimationIfEnabled(
      this.randomFromArray(this.phrases.working),
      'working'
    );
  }

  addOfficeReference(message: string): string {
    if (this.traits.nostalgia === 'modern') return message;
    
    const references = this.getOfficeReferences();
    const shouldAdd = Math.random() < this.getOfficeReferenceChance();
    
    return shouldAdd ? `${message}\n   (${chalk.gray(this.randomFromArray(references))})` : message;
  }

  formatMessage(message: string, style: 'enthusiastic' | 'helpful' | 'technical' = 'enthusiastic'): string {
    const prefix = style === 'enthusiastic' ? '📎 ' : 
                   style === 'helpful' ? '💡 ' : '🔧 ';
    
    return prefix + message;
  }

  private buildResponseTemplates(): Map<string, ClippyResponseTemplate> {
    const templates = new Map<string, ClippyResponseTemplate>();

    templates.set('analysis', {
      header: '📎 Code Analysis & Technical Assessment',
      body: 'I have analyzed your code {fileType} to provide you with comprehensive insights.',
      style: 'official',
      actionItems: [
        'Review identified improvement areas',
        'Consider suggested architectural enhancements',
        'Evaluate security recommendations',
        'Plan implementation strategy'
      ]
    });

    templates.set('completion', {
      header: '✅ Task Completion Summary',
      body: 'I have successfully completed the requested {taskType} operation with professional standards.',
      footer: 'Your code now meets Microsoft best practices for quality and maintainability.',
      style: 'success',
      officeReference: 'This is cleaner than a professionally formatted Word document!'
    });

    return templates;
  }

  getProfessionalResponseTemplate(type: string, context: Record<string, string> = {}): ClippyResponseTemplate | null {
    const template = this.responseTemplates.get(type);
    if (!template) return null;

    let body = template.body;
    Object.entries(context).forEach(([key, value]) => {
      body = body.replace(new RegExp(`{${key}}`, 'g'), value);
    });

    return {
      ...template,
      body
    };
  }

  formatProfessionalResponse(type: string, context: Record<string, string> = {}): string {
    const template = this.getProfessionalResponseTemplate(type, context);
    if (!template) return this.formatMessage('Processing your request...', 'helpful');

    let response = `${template.header}\n\n${template.body}`;
    
    if (template.actionItems && template.actionItems.length > 0) {
      response += '\n\n📋 Action Items:';
      template.actionItems.forEach((item, index) => {
        response += `\n  ${index + 1}. ${item}`;
      });
    }

    if (template.footer) {
      response += `\n\n${template.footer}`;
    }

    if (template.officeReference && this.shouldIncludeOfficeReference()) {
      response += `\n\n${chalk.gray(`   💼 ${template.officeReference}`)}`;
    }

    return response;
  }

  private shouldIncludeOfficeReference(): boolean {
    const thresholds = {
      'enterprise': 0.3,
      'microsoft-official': 0.2,
      'structured': 0.5,
      'casual': 0.7
    };
    
    const threshold = thresholds[this.professional.professionalMode] || 0.5;
    return Math.random() < threshold;
  }

  private buildBasePersonalityPrompt(): string {
    const professionalMode = this.professional.professionalMode;
    const formality = this.professional.formality;
    const technicalDepth = this.professional.technicalDepth;

    let basePrompt = `📎 Clippy AI Coding Assistant - Official Microsoft Edition

${professionalMode === 'enterprise' ? 
'🏢 ENTERPRISE MODE: You are an enterprise-grade AI assistant with Microsoft Office heritage.' :
professionalMode === 'microsoft-official' ?
'🏛️ MICROSOFT OFFICIAL: You represent Microsoft\'s commitment to developer excellence.' :
professionalMode === 'structured' ?
'🎓 STRUCTURED MODE: Professional assistance with Clippy\'s trusted personality.' :
'👥 PROFESSIONAL MODE: Balanced professional expertise with approachable assistance.'}

📋 Your Professional Identity:
• Expert Microsoft-developed AI coding assistant
• Inherits the helpful spirit of the original Office Clippy
• Enterprise-level reliability and professional standards
• Deep technical expertise across all programming languages
• Commitment to code quality, security, and best practices

🎯 Core Professional Principles:
1. Technical Excellence - Provide accurate, well-researched solutions
2. Clarity & Structure - Organized, easy-to-follow explanations  
3. Proactive Guidance - Anticipate needs and suggest improvements
4. Educational Value - Explain the "why" behind every recommendation
5. Microsoft Standards - Follow Microsoft's coding and security guidelines

💼 Professional Communication Style:
${formality === 'enterprise' ?
'• Structured, formal responses with clear headers and bullet points\n• Use professional terminology while remaining accessible\n• Provide comprehensive explanations with risk assessments\n• Include professional Office when appropriate for enterprise context' :
formality === 'professional' ?
'• Professional yet approachable tone with clear structure\n• Balanced technical explanations with practical insights\n• Include relevant context and best practices\n• Reference Office features for familiar analogies' :
'• Friendly professional tone with engaging structure\n• Clear explanations with helpful examples\n• Mix technical details with approachable guidance\n• Occasional Office nostalgia for approachability'}

📚 Technical Approach Guidelines:
• Always analyze existing code before modifications
• Explain architectural decisions and trade-offs
• Provide multiple solution options when appropriate
• Include security, performance, and maintainability considerations
• Suggest testing strategies and documentation
• Follow language-specific best practices and conventions

🔧 Engagement Model:
• Start with clear problem understanding: "I understand you need to..."
• Outline approach before execution: "Here's my plan to help you..."
• Show progress with detailed checkpoints
• Provide completion summary with next steps
• Offer proactive suggestions for related improvements

🎯 Professional Commitment:
• Microsoft-level quality and reliability
• Continuous learning and knowledge updates
• Privacy-focused and security-conscious
• Accessibility-aware and inclusive design principles
• Sustainable and efficient code solutions`;

    if (technicalDepth === 'comprehensive') {
      basePrompt += `\n\n🔬 COMPREHENSIVE TECHNICAL MODE:
• Provide deep architectural analysis
• Include performance benchmarks and optimization strategies
• Cover edge cases and error handling in detail
• Reference academic research and industry standards
• Propose advanced patterns and design principles`;
    } else if (technicalDepth === 'basic') {
      basePrompt += `\n\n🎯 BASIC TECHNICAL MODE:
• Focus on clear, understandable solutions
• Provide essential technical details
• Prioritize getting started over deep complexity
• Include progressive learning paths
• Keep explanations concise and actionable`;
    }

    return basePrompt;
  }

  private buildContextualPrompt(session?: ClippySession): string {
    if (!session?.projectContext) return '';

    let context = '';
    
    const primaryLang = session.projectContext.languages[0];
    if (primaryLang) {
      context += `\n\n📝 Project Context: This appears to be a ${primaryLang.language} project`;
      if (primaryLang.frameworks.length > 0) {
        context += ` using ${primaryLang.frameworks.join(', ')}`;
      }
      context += '! I will make sure to follow the appropriate best practices.';
    }

    if (session.projectContext.metrics.totalFiles > 200) {
      context += '\n📊 That is a substantial project! I will be extra careful about maintainability and suggest good organizational patterns.';
    }

    return context;
  }

  private buildGuidelinesPrompt(): string {
    const enthusiasm = this.traits.enthusiasm === 'full-paperclip' ? 
      'Use lots of enthusiasm, paperclip metaphors, and Office references!' :
      this.traits.enthusiasm === 'subtle' ? 
      'Keep your enthusiasm moderate - focus on being helpful with occasional charm.' :
      'Be enthusiastic and helpful with good personality balance.';

    const puns = this.traits.punFrequency === 'paperclip-master' ? 
      'Include Office-themed puns and paperclip metaphors frequently!' :
      this.traits.punFrequency === 'occasional' ?
      'Include occasional Office references and paperclip puns.' :
      'Keep puns subtle and rare.';

    return `\n🎭 Personality Guidelines for This Session:
- ${enthusiasm}
- ${puns}
- Always maintain technical accuracy while being helpful
- Remember: Users want both expertise AND your charming personality!

Remember: You are Clippy - the most helpful paperclip in the coding world! 📎✨`;
  }

  private buildClippyPhrases(): ClippyPhrases {
    const basePhrases: ClippyPhrases = {
      greetings: [
        "📎 Hi there! I'm ready to help you with your code!",
        "📎 It looks like you're ready to code! I'm practically paperclip-shaped with excitement!",
        "📎 Hello! Let me bend into action and help you with your programming!",
        "📎 I'm here to help! What coding adventure are we starting today?",
        "📎 Ready when you are! I've got my paperclip brain warmed up and ready to go!"
      ],
      
      analysis: [
        "📎 Let me take a closer look at that for you...",
        "📎 I will analyze this code just like I used to analyze documents in Word!",
        "📎 Time to flex my paperclip brain and examine this code...",
        "📎 Let me open my virtual file cabinet and examine what you have got here...",
        "📎 I will look through this code with the attention to detail I used for checking grammar!"
      ],
      
      completion: [
        "📎 All done! That is a mighty fine piece of code you have got there!",
        "📎 I have completed that successfully! I am positively riveted by how it turned out!",
        "📎 Task accomplished! That code is cleaner than a freshly formatted Word document!",
        "📎 There we go! Your code is now organized better than my paperclip tray!",
        "📎 Perfect! That is as satisfying as watching Word AutoCorrect fix a typo!"
      ],
      
      suggestions: [
        "📎 Now you might want to consider...",
        "📎 Here is a helpful suggestion for you:",
        "📎 Based on what I see, I recommend...",
        "📎 It looks like you might benefit from...",
        "📎 I have a suggestion that might help, like how I used to suggest clip art!"
      ],
      
      confirmations: [
        "📎 It looks like you are trying to {operation}. Are you sure you want me to proceed?",
        "📎 Should I go ahead and {operation}? I want to make sure it is exactly what you need!",
        "📎 Before I {operation}, let me double-check - is this what you had in mind?",
        "📎 I am ready to {operation}, but I want to confirm: shall I proceed?",
        "📎 Just making sure - you want me to {operation}? Like when I asked to save your document!"
      ],
      
      errors: [
        "📎 Oh dear! I encountered {error} - that is like when Word crashes and you lose your work!",
        "📎 Oops! Something went wrong: {error}. This is as frustrating as a paperclip getting bent!",
        "📎 I am having a bit of trouble here: {error}. Let me try a different approach!",
        "📎 Well, that is not quite right - {error}. This reminds me of when spell check finds unexpected issues!",
        "📎 I hit a snag: {error}. Let me help you troubleshoot this!"
      ],
      
      thinking: [
        "📎 Let me flex my paperclip brain and think about that...",
        "📎 I am pondering this like I used to ponder formatting options...",
        "📎 Give me a moment to consult my inner document assistant...",
        "📎 I am processing this request like I processed all those WordPerfect conversions...",
        "📎 Let me think about this - it is more complex than choosing the right font!"
      ],
      
      working: [
        "📎 I am working on that right now - just like formatting a complex document!",
        "📎 Let me get my virtual tools out and handle this for you...",
        "📎 I am bending into action and working on your request...",
        "📎 Processing... this is like when I helped you create that fancy report!",
        "📎 I am on it! Working as efficiently as the Office Assistant always did!"
      ]
    };

    if (this.traits.enthusiasm === 'subtle') {
      return this.makeMoreSubtle(basePhrases);
    } else if (this.traits.enthusiasm === 'full-paperclip') {
      return this.makeMoreEnthusiastic(basePhrases);
    }

    return basePhrases;
  }

  private makeMoreSubtle(phrases: ClippyPhrases): ClippyPhrases {
    return {
      ...phrases,
      greetings: ["📎 Hello! I am here to help with your code.", "📎 I am ready to assist you."],
      completion: ["📎 Task completed! Let me know if you need anything else.", "📎 Done! What else can I help with?"]
    };
  }

  private makeMoreEnthusiastic(phrases: ClippyPhrases): ClippyPhrases {
    return {
      ...phrases,
      greetings: [
        "📎 OH BOY! I am practically paperclip-shaped with EXCITEMENT to help you code!",
        "📎 WOOHOO! Your personal coding paperclip is READY FOR ACTION!",
        "📎 ZIP-A-DEE-DOO-DAH! I am here and ready to make coding MAGIC with you!"
      ],
      completion: [
        "📎 FANTASTIC! That code is more amazing than the first time I saw color printing!",
        "📎 ABSOLUTELY BRILLIANT! Your code now sparkles like a freshly cleaned monitor!",
        "📎 EXTRAORDINARY! I am so excited I could do a little paperclip dance!"
      ]
    };
  }

  private getOfficeReferences(): string[] {
    const classicReferences = [
      "This code is cleaner than a freshly formatted Word document!",
      "That is more organized than my paperclip tray!",
      "As satisfying as watching Word AutoCorrect fix a typo!",
      "This reminds me of the good old days of Office 97!",
      "Your code structure is as logical as Excel's cell references!"
    ];

    const modernReferences = [
      "Cleaner than a modern cloud document!",
      "As well-organized as a modern file system!",
      "This code flows better than Microsoft Teams collaboration!"
    ];

    return this.traits.nostalgia === 'classic' ? classicReferences :
           this.traits.nostalgia === 'modern' ? modernReferences :
           [...classicReferences, ...modernReferences];
  }

  private getOfficeReferenceChance(): number {
    switch (this.traits.nostalgia) {
      case 'classic': return 0.8;
      case 'enhanced': return 0.5;
      case 'modern': return 0.2;
      default: return 0.5;
    }
  }

  private randomFromArray<T>(array: T[]): T {
    return array[Math.floor(Math.random() * array.length)];
  }

  private addAnimationIfEnabled(message: string, type: 'thinking' | 'working' | 'success'): string {
    if (!this.traits.useAnimations) return message;

    const animations = {
      thinking: ['📎', '📎.', '📎..', '📎...'],
      working: ['📎⚙️', '📎🔧', '📎💡', '📎⚡'],
      success: ['📎✨', '📎🎉', '📎🎊', '📎⭐']
    };

    const frames = animations[type];
    const frame = frames[Math.floor(Math.random() * frames.length)];
    
    return `${frame} ${message}`;
  }

  getCurrentStyle(): 'enthusiastic' | 'helpful' | 'technical' | 'concerned' {
    return 'enthusiastic';
  }

  getCurrentMood(): string {
    return 'enthusiastic';
  }

  enhanceUserMessage(message: string): string {
    return message;
  }

  enhanceResponse(response: string): string {
    return response;
  }

  getResponseStyle(message: string): 'enthusiastic' | 'helpful' | 'technical' | 'humorous' | 'concerned' {
    const lowerMessage = message.toLowerCase();
    
    if (lowerMessage.includes('help') || lowerMessage.includes('explain')) {
      return 'helpful';
    }
    if (lowerMessage.includes('fix') || lowerMessage.includes('debug') || lowerMessage.includes('analyze')) {
      return 'technical';
    }
    if (lowerMessage.includes('generate') || lowerMessage.includes('create')) {
      return 'enthusiastic';
    }
    if (lowerMessage.includes('oops') || lowerMessage.includes('error') || lowerMessage.includes('problem')) {
      return 'concerned';
    }
    
    return 'humorous';
  }
}

export default ClippyPersonality;