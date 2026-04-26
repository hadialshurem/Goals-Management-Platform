const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  getDB: () => ipcRenderer.invoke('db:read'),
  saveDB: (data) => ipcRenderer.invoke('db:write', data),
  addProject: (project) => ipcRenderer.invoke('db:addProject', project),
  addGoal: (goal) => ipcRenderer.invoke('db:addGoal', goal),
  addTask: (task) => ipcRenderer.invoke('db:addTask', task),
  updateTask: (id, updates) => ipcRenderer.invoke('db:updateTask', id, updates),
});
