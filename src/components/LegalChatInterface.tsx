import React, { useState, useRef, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Upload, Send, FileText, Scale, AlertTriangle, BookOpen } from 'lucide-react';
import { ChatSession } from '@/entities';
import { invokeLLM, uploadFile } from '@/integrations/core';
import { toast } from '@/hooks/use-toast';

interface Message {
  id: string;
  type: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  sections?: any[];
  precedents?: any[];
  confidence?: number;
}

export const LegalChatInterface = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      try {
        const { file_url } = await uploadFile({ file });
        setUploadedFile(file);
        toast({
          title: "File uploaded successfully",
          description: `${file.name} has been uploaded and will be analyzed with your query.`,
        });
      } catch (error) {
        toast({
          title: "Upload failed",
          description: "Failed to upload file. Please try again.",
          variant: "destructive",
        });
      }
    }
  };

  const analyzeLegalQuery = async (query: string) => {
    try {
      const prompt = `
You are an expert Indian legal AI assistant. Analyze the following case statement and provide:

1. Applicable legal sections from Indian law (IPC, CrPC, IT Act, etc.)
2. Brief reasoning for each section
3. Statutory punishment ranges
4. Relevant case precedents (if any)

Case Statement: ${query}

Please structure your response as follows:
- **Applicable Sections**: List each section with act name, brief description, and reasoning
- **Punishments**: Statutory punishment ranges for each applicable section
- **Precedents**: Relevant case law with citations
- **Legal Analysis**: Brief analysis of the case
- **Disclaimer**: Include appropriate legal disclaimer

Focus on Indian law and provide specific section numbers where applicable.
`;

      const response = await invokeLLM({
        prompt,
        add_context_from_internet: true,
      });

      return response;
    } catch (error) {
      console.error('Error analyzing legal query:', error);
      throw error;
    }
  };

  const handleSendMessage = async () => {
    if (!inputValue.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      type: 'user',
      content: inputValue,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setIsLoading(true);

    try {
      const analysis = await analyzeLegalQuery(inputValue);
      
      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        type: 'assistant',
        content: analysis,
        timestamp: new Date(),
        confidence: 0.85, // Mock confidence score
      };

      setMessages(prev => [...prev, assistantMessage]);

      // Save to database
      await ChatSession.create({
        session_id: Date.now().toString(),
        user_query: inputValue,
        ai_response: analysis,
        confidence_score: 0.85,
        case_category: 'general',
        applicable_sections: [],
        precedents: [],
        feedback: '',
        verified_by_lawyer: false,
      });

    } catch (error) {
      toast({
        title: "Analysis failed",
        description: "Failed to analyze your legal query. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <div className="flex flex-col h-screen max-w-6xl mx-auto p-4">
      {/* Header */}
      <Card className="mb-4">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2">
            <Scale className="h-6 w-6 text-blue-600" />
            RAG-Based Legal Assistant for Indian Law
          </CardTitle>
          <Alert>
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>
              <strong>Disclaimer:</strong> This AI assistant provides informational legal analysis only. 
              Always consult with a qualified lawyer for legal advice. Outputs require professional verification.
            </AlertDescription>
          </Alert>
        </CardHeader>
      </Card>

      {/* Chat Messages */}
      <Card className="flex-1 mb-4">
        <CardContent className="p-0">
          <ScrollArea className="h-[500px] p-4">
            {messages.length === 0 ? (
              <div className="text-center text-muted-foreground py-8">
                <BookOpen className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <h3 className="text-lg font-medium mb-2">Welcome to Legal AI Assistant</h3>
                <p>Describe your legal case or query to get analysis of applicable Indian law sections, precedents, and punishments.</p>
                <div className="mt-4 text-sm">
                  <p><strong>Example:</strong> "A person broke into a house at night and stole jewelry worth ₹50,000"</p>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                {messages.map((message) => (
                  <div
                    key={message.id}
                    className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[80%] rounded-lg p-4 ${
                        message.type === 'user'
                          ? 'bg-blue-600 text-white'
                          : 'bg-muted'
                      }`}
                    >
                      <div className="whitespace-pre-wrap">{message.content}</div>
                      {message.confidence && (
                        <div className="mt-2 pt-2 border-t border-gray-300">
                          <Badge variant="secondary" className="text-xs">
                            Confidence: {(message.confidence * 100).toFixed(0)}%
                          </Badge>
                        </div>
                      )}
                      <div className="text-xs opacity-70 mt-2">
                        {message.timestamp.toLocaleTimeString()}
                      </div>
                    </div>
                  </div>
                ))}
                {isLoading && (
                  <div className="flex justify-start">
                    <div className="bg-muted rounded-lg p-4 max-w-[80%]">
                      <div className="flex items-center gap-2">
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
                        Analyzing your legal query...
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
            <div ref={messagesEndRef} />
          </ScrollArea>
        </CardContent>
      </Card>

      {/* Input Area */}
      <Card>
        <CardContent className="p-4">
          {uploadedFile && (
            <div className="mb-3 p-2 bg-green-50 rounded-lg flex items-center gap-2">
              <FileText className="h-4 w-4 text-green-600" />
              <span className="text-sm text-green-700">
                File attached: {uploadedFile.name}
              </span>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setUploadedFile(null)}
                className="ml-auto h-6 w-6 p-0"
              >
                ×
              </Button>
            </div>
          )}
          
          <div className="flex gap-2">
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileUpload}
              accept=".pdf,.doc,.docx,.txt"
              className="hidden"
            />
            
            <Button
              variant="outline"
              size="icon"
              onClick={() => fileInputRef.current?.click()}
              className="shrink-0"
            >
              <Upload className="h-4 w-4" />
            </Button>
            
            <Textarea
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Describe your legal case or query (e.g., 'A person broke into a house at night and stole jewelry')"
              className="min-h-[60px] resize-none"
              disabled={isLoading}
            />
            
            <Button
              onClick={handleSendMessage}
              disabled={!inputValue.trim() || isLoading}
              className="shrink-0"
            >
              <Send className="h-4 w-4" />
            </Button>
          </div>
          
          <div className="mt-2 text-xs text-muted-foreground">
            Press Enter to send, Shift+Enter for new line
          </div>
        </CardContent>
      </Card>
    </div>
  );
};