"use client";

import * as React from 'react';
import {
  Folder,
  File as FileIcon,
  FolderOpen,
  FolderPlus,
  FilePlus,
  Trash2,
  Edit,
  Save,
  Upload,
  BrainCircuit,
  PanelLeft,
} from 'lucide-react';
import { useProject } from '@/hooks/use-project';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogClose,
} from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useToast } from '@/hooks/use-toast';
import type { ProjectNode, File } from '@/lib/types';
import { AIAssistantDialog } from '@/components/code-canopy/ai-assistant-dialog';
import { Preview } from '@/components/code-canopy/preview';
import { cn } from '@/lib/utils';

interface FileTreeItemProps {
  node: ProjectNode;
  level: number;
  activeFileId: string | null;
  onSelectFile: (id: string) => void;
  onRename: (id: string, newName: string) => void;
  onDelete: (id: string) => void;
  onToggleFolder: (id: string) => void;
}

function FileTreeItem({
  node,
  level,
  activeFileId,
  onSelectFile,
  onRename,
  onDelete,
  onToggleFolder,
}: FileTreeItemProps) {
  const [isEditing, setIsEditing] = React.useState(false);
  const [newName, setNewName] = React.useState(node.name);
  const [showDeleteConfirm, setShowDeleteConfirm] = React.useState(false);

  const handleRename = () => {
    if (newName.trim() && newName !== node.name) {
      onRename(node.id, newName.trim());
    }
    setIsEditing(false);
  };

  const Icon = node.type === 'folder' ? (node.isOpen ? FolderOpen : Folder) : FileIcon;

  return (
    <div>
      <div
        className={cn(
          'group flex items-center justify-between py-1 px-2 rounded-md hover:bg-secondary cursor-pointer',
          activeFileId === node.id && 'bg-secondary'
        )}
        style={{ paddingLeft: `${level * 1.5 + 0.5}rem` }}
        onClick={() => (node.type === 'file' ? onSelectFile(node.id) : onToggleFolder(node.id))}
      >
        <div className="flex items-center gap-2 truncate">
          <Icon className="h-4 w-4 shrink-0" />
          {isEditing ? (
            <Input
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              onBlur={handleRename}
              onKeyDown={(e) => e.key === 'Enter' && handleRename()}
              className="h-7 text-sm"
              autoFocus
              onClick={(e) => e.stopPropagation()}
            />
          ) : (
            <span className="truncate text-sm">{node.name}</span>
          )}
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
            <Button variant="ghost" size="icon" className="h-6 w-6 opacity-0 group-hover:opacity-100">
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4"><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/><circle cx="5" cy="12" r="1"/></svg>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent onClick={(e) => e.stopPropagation()}>
            <DropdownMenuItem onSelect={() => setIsEditing(true)}>
              <Edit className="mr-2 h-4 w-4" />
              <span>Rename</span>
            </DropdownMenuItem>
            <DropdownMenuItem onSelect={() => setShowDeleteConfirm(true)} className="text-destructive">
              <Trash2 className="mr-2 h-4 w-4" />
              <span>Delete</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      {node.type === 'folder' && node.isOpen && (
        <div>
          {node.children.map((child) => (
            <FileTreeItem
              key={child.id}
              node={child}
              level={level + 1}
              activeFileId={activeFileId}
              onSelectFile={onSelectFile}
              onRename={onRename}
              onDelete={onDelete}
              onToggleFolder={onToggleFolder}
            />
          ))}
        </div>
      )}
      <AlertDialog open={showDeleteConfirm} onOpenChange={setShowDeleteConfirm}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete "{node.name}". This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={() => onDelete(node.id)} className="bg-destructive hover:bg-destructive/90">Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

function FileTree({ project, ...props }: { project: ProjectNode } & Omit<FileTreeItemProps, 'node' | 'level'>) {
    if (project.type !== 'folder') return null;
    return (
        <>
            {project.children.map(node => (
                <FileTreeItem key={node.id} node={node} level={0} {...props} />
            ))}
        </>
    );
}

export default function CodeCanopyPage() {
  const {
    project,
    isLoaded,
    addNode,
    updateNode,
    deleteNode,
    toggleFolder,
    saveProject,
    importFile,
  } = useProject();
  const [activeFileId, setActiveFileId] = React.useState<string | null>('index.html');
  const [showNewDialog, setShowNewDialog] = React.useState< 'file' | 'folder' | null>(null);
  const [newNodeName, setNewNodeName] = React.useState('');
  const [showAIAssistant, setShowAIAssistant] = React.useState(false);
  const [sidebarOpen, setSidebarOpen] = React.useState(true);
  const importFileRef = React.useRef<HTMLInputElement>(null);

  const { toast } = useToast();

  const activeFile = React.useMemo(() => {
    if (!project || !activeFileId) return null;
    function findFile(nodes: ProjectNode[]): File | null {
      for (const node of nodes) {
        if (node.type === 'file' && node.id === activeFileId) {
          return node;
        }
        if (node.type === 'folder') {
          const found = findFile(node.children);
          if (found) return found;
        }
      }
      return null;
    }
    return findFile(project.children);
  }, [project, activeFileId]);
  
  const handleCreateNode = () => {
    if (newNodeName.trim() && showNewDialog) {
      addNode(project.id, newNodeName.trim(), showNewDialog);
      setNewNodeName('');
      setShowNewDialog(null);
    }
  };

  const handleFileContentChange = (content: string) => {
    if (activeFileId) {
      updateNode(activeFileId, { content });
    }
  };

  const handleImportFile = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      importFile(file, project.id);
      toast({ title: "File imported successfully", description: `Added ${file.name} to the project.` });
    }
    event.target.value = ''; // Reset input
  };
  
  if (!isLoaded) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-background">
        <div className="flex items-center gap-2">
           <svg className="animate-spin h-8 w-8 text-primary" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
          <span className="text-xl">Loading Code Canopy...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-background text-foreground">
      {/* Sidebar */}
      <aside className={cn("flex flex-col border-r border-border transition-all duration-300", sidebarOpen ? "w-72" : "w-0 overflow-hidden")}>
        <div className="flex h-14 items-center border-b border-border p-4">
          <BrainCircuit className="h-7 w-7 text-primary" />
          <h1 className="ml-3 text-xl font-bold">Code Canopy</h1>
        </div>
        <div className="flex items-center justify-between p-2">
          <span className="text-sm font-medium text-muted-foreground">File Explorer</span>
          <div className="flex">
            <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => setShowNewDialog('file')}>
              <FilePlus className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => setShowNewDialog('folder')}>
              <FolderPlus className="h-4 w-4" />
            </Button>
          </div>
        </div>
        <ScrollArea className="flex-1 px-2">
            {project && <FileTree 
                project={project} 
                activeFileId={activeFileId}
                onSelectFile={setActiveFileId}
                onRename={updateNode}
                onDelete={deleteNode}
                onToggleFolder={toggleFolder}
            />}
        </ScrollArea>
        <div className="border-t border-border p-2 flex gap-2">
            <Button onClick={saveProject} className="w-full">
                <Save className="mr-2 h-4 w-4" /> Save Project
            </Button>
            <Button onClick={() => importFileRef.current?.click()} variant="outline" className="w-full">
                <Upload className="mr-2 h-4 w-4" /> Import
            </Button>
            <input type="file" ref={importFileRef} onChange={handleImportFile} className="hidden" />
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex flex-1 flex-col">
        <header className="flex h-14 items-center border-b border-border px-4">
            <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setSidebarOpen(!sidebarOpen)}>
                <PanelLeft className="h-5 w-5" />
            </Button>
            <div className="ml-4 flex-1 truncate text-sm">
                {activeFile ? `Editing: ${activeFile.name}` : "Select a file to start editing"}
            </div>
            <Button onClick={() => setShowAIAssistant(true)} disabled={!activeFile} variant="outline">
                <BrainCircuit className="mr-2 h-4 w-4" /> AI Assistant
            </Button>
        </header>
        
        <div className="flex-1 overflow-y-auto">
            {activeFile ? (
                <Tabs defaultValue="editor" className="h-full flex flex-col">
                    <div className="p-2 border-b border-border">
                        <TabsList>
                            <TabsTrigger value="editor">Editor</TabsTrigger>
                            {activeFile.name.endsWith('.html') && (
                                <TabsTrigger value="preview">Preview</TabsTrigger>
                            )}
                        </TabsList>
                    </div>
                    <TabsContent value="editor" className="flex-1 h-0">
                        <Textarea
                            value={activeFile.content}
                            onChange={(e) => handleFileContentChange(e.target.value)}
                            className="h-full w-full resize-none border-0 rounded-none focus-visible:ring-0 focus-visible:ring-offset-0 p-4 font-code text-sm bg-background"
                            placeholder="Start typing your code here..."
                        />
                    </TabsContent>
                    {activeFile.name.endsWith('.html') && (
                       <TabsContent value="preview" className="flex-1 bg-white h-0">
                            <Preview file={activeFile} project={project} />
                        </TabsContent>
                    )}
                </Tabs>
            ) : (
                <div className="flex h-full items-center justify-center text-muted-foreground">
                    <p>Select a file from the explorer to begin.</p>
                </div>
            )}
        </div>
      </main>

      {/* New File/Folder Dialog */}
      <Dialog open={!!showNewDialog} onOpenChange={() => setShowNewDialog(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create New {showNewDialog}</DialogTitle>
          </DialogHeader>
          <Input 
            placeholder={showNewDialog === 'file' ? "e.g., script.js" : "e.g., components"}
            value={newNodeName}
            onChange={(e) => setNewNodeName(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleCreateNode()}
          />
          <DialogFooter>
            <DialogClose asChild>
                <Button variant="ghost">Cancel</Button>
            </DialogClose>
            <Button onClick={handleCreateNode}>Create</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      
      {/* AI Assistant Dialog */}
      {activeFile && (
          <AIAssistantDialog
            isOpen={showAIAssistant}
            setIsOpen={setShowAIAssistant}
            codeContext={activeFile.content}
            onApplySuggestion={(suggestion) => handleFileContentChange(activeFile.content + '\n' + suggestion)}
          />
      )}
    </div>
  );
}
