"use client";

import React, { useMemo } from 'react';
import type { File, Project, ProjectNode } from '@/lib/types';

interface PreviewProps {
  file: File;
  project: Project | null;
}

const findFileByPath = (path: string, project: Project): string | null => {
    const parts = path.split('/').filter(p => p);
    let currentLevel: ProjectNode[] = project.children;
    for (let i = 0; i < parts.length; i++) {
        const part = parts[i];
        const node = currentLevel.find(n => n.name === part);
        if (!node) return null;

        if (i === parts.length - 1 && node.type === 'file') {
            return node.content;
        }

        if (node.type === 'folder') {
            currentLevel = node.children;
        } else {
            return null;
        }
    }
    return null;
};


export function Preview({ file, project }: PreviewProps) {
    const srcDoc = useMemo(() => {
        if (!project || !file || !file.name.endsWith('.html')) {
            return '';
        }

        let htmlContent = file.content;

        // Inline CSS
        const cssRegex = /<link\s+.*?href="([^"]+\.css)".*?>/g;
        htmlContent = htmlContent.replace(cssRegex, (match, path) => {
            const cssContent = findFileByPath(path, project);
            return cssContent ? `<style>${cssContent}</style>` : match;
        });

        // Inline JS
        const jsRegex = /<script\s+.*?src="([^"]+\.js)".*?><\/script>/g;
        htmlContent = htmlContent.replace(jsRegex, (match, path) => {
            const jsContent = findFileByPath(path, project);
            return jsContent ? `<script>${jsContent}</script>` : match;
        });
        
        return htmlContent;
    }, [file, project]);

    return (
        <iframe
            title="Preview"
            srcDoc={srcDoc}
            className="w-full h-full border-0"
            sandbox="allow-scripts allow-same-origin"
        />
    );
}
