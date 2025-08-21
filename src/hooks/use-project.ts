"use client";

import { useState, useEffect, useCallback } from 'react';
import type { Project, ProjectNode, Folder, File as ProjectFile } from '@/lib/types';
import { defaultProject } from '@/lib/default-project';
import { useToast } from '@/hooks/use-toast';

const PROJECT_STORAGE_KEY = 'code-canopy-project';

const generateId = () => `id_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

// Helper functions for immutable tree manipulation
const deepClone = <T,>(obj: T): T => JSON.parse(JSON.stringify(obj));

const findAndManipulateNode = (
  nodes: ProjectNode[],
  targetId: string,
  manipulationFn: (node: ProjectNode, parent: ProjectNode[]) => void
): boolean => {
  for (let i = 0; i < nodes.length; i++) {
    const node = nodes[i];
    if (node.id === targetId) {
      manipulationFn(node, nodes);
      return true;
    }
    if (node.type === 'folder' && node.children) {
      if (findAndManipulateNode(node.children, targetId, manipulationFn)) {
        return true;
      }
    }
  }
  return false;
};

export const useProject = () => {
  const [project, setProject] = useState<Project | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    try {
      const savedProjectJson = localStorage.getItem(PROJECT_STORAGE_KEY);
      if (savedProjectJson) {
        setProject(JSON.parse(savedProjectJson));
      } else {
        setProject(defaultProject);
      }
    } catch (error) {
      console.error("Failed to load project from localStorage", error);
      setProject(defaultProject);
    }
    setIsLoaded(true);
  }, []);

  const saveProject = useCallback(() => {
    if (project) {
      try {
        localStorage.setItem(PROJECT_STORAGE_KEY, JSON.stringify(project));
        toast({ title: "Project Saved!", description: "Your project has been saved to local storage." });
      } catch (error) {
        console.error("Failed to save project to localStorage", error);
        toast({ variant: "destructive", title: "Save Failed", description: "Could not save project." });
      }
    }
  }, [project, toast]);

  const updateProjectState = (updater: (draft: Project) => void) => {
    setProject(currentProject => {
      if (!currentProject) return null;
      const newProject = deepClone(currentProject);
      updater(newProject);
      return newProject;
    });
  };

  const addNode = (parentId: string, name: string, type: 'file' | 'folder') => {
    updateProjectState(draft => {
      findAndManipulateNode(draft.children, parentId, (node) => {
        if (node.type === 'folder') {
          const newNode: ProjectNode = type === 'file'
            ? { id: generateId(), name, content: '', type: 'file' }
            : { id: generateId(), name, children: [], type: 'folder', isOpen: true };
          node.children.push(newNode);
          node.isOpen = true; // Open folder when adding a new item
        }
      });
    });
  };
  
  const deleteNode = (nodeId: string) => {
    updateProjectState(draft => {
      const deleteRecursively = (nodes: ProjectNode[], id: string) => {
        const index = nodes.findIndex(n => n.id === id);
        if (index > -1) {
          nodes.splice(index, 1);
          return true;
        }
        return nodes.some(n => n.type === 'folder' && deleteRecursively(n.children, id));
      };
      deleteRecursively(draft.children, nodeId);
    });
  };

  const updateNode = (nodeId: string, updates: Partial<ProjectNode>) => {
    updateProjectState(draft => {
      findAndManipulateNode(draft.children, nodeId, (node) => {
        Object.assign(node, updates);
      });
    });
  };

  const toggleFolder = (folderId: string) => {
    updateProjectState(draft => {
        findAndManipulateNode(draft.children, folderId, (node) => {
            if (node.type === 'folder') {
                node.isOpen = !node.isOpen;
            }
        });
    });
  };

  const importFile = (file: globalThis.File, parentId: string) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const content = e.target?.result as string;
      const newFile: ProjectFile = {
        id: generateId(),
        name: file.name,
        content,
        type: 'file',
      };
      updateProjectState(draft => {
        findAndManipulateNode(draft.children, parentId, node => {
          if (node.type === 'folder') {
            node.children.push(newFile);
            node.isOpen = true;
          }
        });
      });
    };
    reader.readAsText(file);
  };

  return { 
    project: project as Project, // Cast because we handle null case with isLoaded
    isLoaded, 
    setProject, 
    addNode, 
    deleteNode, 
    updateNode,
    toggleFolder,
    saveProject,
    importFile
  };
};
