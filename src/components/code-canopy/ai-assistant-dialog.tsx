"use client";

import React, { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { generateCodeSuggestions } from '@/ai/flows/generate-code-suggestions';

interface AIAssistantDialogProps {
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  codeContext: string;
  onApplySuggestion: (suggestion: string) => void;
}

export function AIAssistantDialog({ isOpen, setIsOpen, codeContext, onApplySuggestion }: AIAssistantDialogProps) {
  const [prompt, setPrompt] = useState('');
  const [suggestion, setSuggestion] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const handleGenerate = async () => {
    if (!prompt.trim()) {
      toast({
        variant: 'destructive',
        title: 'Prompt is empty',
        description: 'Please enter a prompt to get a suggestion.',
      });
      return;
    }

    setIsLoading(true);
    setSuggestion('');
    try {
      const result = await generateCodeSuggestions({ codeContext, prompt });
      setSuggestion(result.suggestion);
    } catch (error) {
      console.error('AI suggestion error:', error);
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Failed to get AI suggestion. Please try again.',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleApply = () => {
    onApplySuggestion(suggestion);
    setIsOpen(false);
    setSuggestion('');
    setPrompt('');
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogContent className="sm:max-w-[625px]">
        <DialogHeader>
          <DialogTitle>AI Code Assistant</DialogTitle>
          <DialogDescription>
            Describe what you want to do, and the AI will suggest code for you.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid gap-2">
            <label htmlFor="prompt" className="text-sm font-medium">Your Prompt</label>
            <Textarea
              id="prompt"
              placeholder="e.g., 'Refactor this to use async/await' or 'Add a loading spinner'"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              rows={3}
            />
          </div>
          <Button onClick={handleGenerate} disabled={isLoading}>
            {isLoading ? (
             <>
                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Generating...
             </>
            ) : (
              'Generate Suggestion'
            )}
          </Button>
          {suggestion && (
            <div className="grid gap-2">
              <label className="text-sm font-medium">AI Suggestion</label>
              <div className="rounded-md border bg-secondary p-4 max-h-60 overflow-y-auto">
                <pre className="whitespace-pre-wrap text-sm font-code">
                  <code>{suggestion}</code>
                </pre>
              </div>
            </div>
          )}
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => setIsOpen(false)}>Cancel</Button>
          <Button onClick={handleApply} disabled={!suggestion}>Apply Suggestion</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
