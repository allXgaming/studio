import type { Project } from './types';

export const defaultProject: Project = {
  id: 'root',
  name: 'CodeCanopy-Project',
  type: 'folder',
  isOpen: true,
  children: [
    {
      id: 'index.html',
      name: 'index.html',
      type: 'file',
      content: `<!DOCTYPE html>
<html>
<head>
  <title>My Awesome Site</title>
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <h1>Welcome to Code Canopy!</h1>
  <p>You can edit this file and see the changes live in the preview tab.</p>
  <button id="myButton">Click me!</button>
  <script src="script.js"></script>
</body>
</html>`,
    },
    {
      id: 'style.css',
      name: 'style.css',
      type: 'file',
      content: `body {
  font-family: sans-serif;
  background-color: #f0f0f0;
  color: #333;
  padding: 2em;
}

h1 {
  color: #38A3A5;
}

button {
  background-color: #FF9F1C;
  border: none;
  color: #222831;
  padding: 15px 32px;
  text-align: center;
  text-decoration: none;
  display: inline-block;
  font-size: 16px;
  margin: 4px 2px;
  cursor: pointer;
  border-radius: 8px;
  font-weight: bold;
}`,
    },
    {
      id: 'script.js',
      name: 'script.js',
      type: 'file',
      content: `const button = document.getElementById('myButton');
button.addEventListener('click', () => {
  alert('You clicked the button!');
});`,
    },
    {
      id: 'docs',
      name: 'docs',
      type: 'folder',
      isOpen: false,
      children: [
        {
          id: 'readme.md',
          name: 'readme.md',
          type: 'file',
          content: '# Readme\\n\\nThis is a sample project.'
        }
      ]
    }
  ],
};
