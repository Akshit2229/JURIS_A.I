import React, { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Scale, MessageSquare, Database, BarChart3, BookOpen, Shield, Users, Gavel } from 'lucide-react';
import { LegalChatInterface } from '@/components/LegalChatInterface';
import { AdminDashboard } from '@/components/AdminDashboard';
import { LegalSectionManager } from '@/components/LegalSectionManager';

const Index = () => {
  const [activeTab, setActiveTab] = useState('chat');

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-slate-50">
      <div className="container mx-auto p-4">
        {/* Header */}
        <div className="mb-8 text-center">
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="p-3 bg-blue-600 rounded-xl">
              <Scale className="h-8 w-8 text-white" />
            </div>
            <div>
              <h1 className="text-4xl font-bold text-gray-900">
                RAG-Based Legal Assistant
              </h1>
              <p className="text-lg text-gray-600 mt-2">
                AI-Powered Indian Law Knowledge Automation System
              </p>
            </div>
          </div>
          
          <div className="flex flex-wrap justify-center gap-2 mb-6">
            <Badge variant="secondary" className="px-3 py-1">
              <BookOpen className="h-4 w-4 mr-1" />
              Indian Case Law
            </Badge>
            <Badge variant="secondary" className="px-3 py-1">
              <Gavel className="h-4 w-4 mr-1" />
              Statutes & Judgments
            </Badge>
            <Badge variant="secondary" className="px-3 py-1">
              <Shield className="h-4 w-4 mr-1" />
              RAG Pipeline
            </Badge>
            <Badge variant="secondary" className="px-3 py-1">
              <Users className="h-4 w-4 mr-1" />
              Legal Analysis
            </Badge>
          </div>

          <div className="max-w-4xl mx-auto">
            <Card className="bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-200">
              <CardContent className="p-6">
                <h3 className="text-lg font-semibold mb-3 text-blue-900">
                  System Capabilities
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
                  <div className="text-center">
                    <div className="font-medium text-blue-800">Legal Section Mapping</div>
                    <div className="text-blue-600">IPC, CrPC, IT Act</div>
                  </div>
                  <div className="text-center">
                    <div className="font-medium text-blue-800">Precedent Analysis</div>
                    <div className="text-blue-600">Case Citations & Excerpts</div>
                  </div>
                  <div className="text-center">
                    <div className="font-medium text-blue-800">Punishment Prediction</div>
                    <div className="text-blue-600">Statutory References</div>
                  </div>
                  <div className="text-center">
                    <div className="font-medium text-blue-800">Document Processing</div>
                    <div className="text-blue-600">OCR & NER Extraction</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Main Application Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-3 mb-6">
            <TabsTrigger value="chat" className="flex items-center gap-2">
              <MessageSquare className="h-4 w-4" />
              Legal Chat Assistant
            </TabsTrigger>
            <TabsTrigger value="sections" className="flex items-center gap-2">
              <Database className="h-4 w-4" />
              Legal Sections
            </TabsTrigger>
            <TabsTrigger value="admin" className="flex items-center gap-2">
              <BarChart3 className="h-4 w-4" />
              Admin Dashboard
            </TabsTrigger>
          </TabsList>

          <TabsContent value="chat" className="space-y-6">
            <LegalChatInterface />
          </TabsContent>

          <TabsContent value="sections" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Database className="h-5 w-5" />
                  Legal Sections Management
                </CardTitle>
              </CardHeader>
              <CardContent>
                <LegalSectionManager />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="admin" className="space-y-6">
            <AdminDashboard />
          </TabsContent>
        </Tabs>

        {/* Footer */}
        <div className="mt-12 text-center text-sm text-gray-500">
          <div className="border-t pt-6">
            <p className="mb-2">
              <strong>Important Disclaimer:</strong> This AI system provides informational legal analysis only.
            </p>
            <p>
              Always consult with qualified legal professionals for actual legal advice. 
              All outputs require verification by licensed attorneys.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Index;