const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("resumeApi", {
  listResumes: () => ipcRenderer.invoke("resumes:list"),
  createResume: (name) => ipcRenderer.invoke("resumes:create", name),
  deleteResume: (id) => ipcRenderer.invoke("resumes:delete", id),
  getResume: (id) => ipcRenderer.invoke("resumes:get", id),
  ensureDefault: () => ipcRenderer.invoke("resumes:ensure-default"),
  saveAll: (id, payload) => ipcRenderer.invoke("resumes:save", id, payload),
  importResume: () => ipcRenderer.invoke("resumes:import"),
  exportResume: (payload) => ipcRenderer.invoke("resumes:export", payload),
  listVersions: (resumeId) => ipcRenderer.invoke("versions:list", resumeId),
  createVersion: (resumeId, name, data) =>
    ipcRenderer.invoke("versions:create", resumeId, name, data),
  getVersion: (id) => ipcRenderer.invoke("versions:get", id),
  deleteVersion: (id) => ipcRenderer.invoke("versions:delete", id),
  listCoverLetters: (resumeId) => ipcRenderer.invoke("coverletters:list", resumeId),
  getCoverLetter: (id) => ipcRenderer.invoke("coverletters:get", id),
  saveCoverLetter: (resumeId, payload) =>
    ipcRenderer.invoke("coverletters:save", resumeId, payload),
  deleteCoverLetter: (id) => ipcRenderer.invoke("coverletters:delete", id)
});
