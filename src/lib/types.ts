export interface File {
  id: string;
  name: string;
  content: string;
  type: 'file';
}

export interface Folder {
  id: string;
  name: string;
  children: ProjectNode[];
  type: 'folder';
  isOpen?: boolean;
}

export type ProjectNode = File | Folder;

export type Project = Folder;
