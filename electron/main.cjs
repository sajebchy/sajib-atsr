const { app, BrowserWindow, ipcMain, dialog } = require("electron");
const path = require("path");
const fs = require("fs");
const pdfParse = require("pdf-parse");
const PDFDocument = require("pdfkit");
const { Document, Packer, Paragraph, TextRun } = require("docx");
const mammoth = require("mammoth");
const {
  openDatabase,
  initSchema,
  createResume,
  listResumes,
  deleteResume,
  getResume,
  saveAll,
  hydrateResume,
  listVersions,
  createVersion,
  getVersion,
  deleteVersion,
  listCoverLetters,
  getCoverLetter,
  saveCoverLetter,
  deleteCoverLetter
} = require("./db.cjs");
const { parseResumeText } = require("./parser.cjs");

const APP_NAME = "Sajib ATS Friendly Resume Builder";

let mainWindow;
let db;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 1200,
    minHeight: 800,
    title: APP_NAME,
    webPreferences: {
      preload: path.join(__dirname, "preload.cjs"),
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  const devServerUrl = process.env.VITE_DEV_SERVER_URL;
  if (devServerUrl) {
    mainWindow.loadURL(devServerUrl);
  } else {
    mainWindow.loadFile(path.join(__dirname, "..", "dist", "index.html"));
  }
}

function initDatabase() {
  const dbPath = path.join(app.getPath("userData"), "resume-builder", "resume.db");
  db = openDatabase(dbPath);
  initSchema(db, path.join(__dirname, "schema.sql"));
}

function ensureDefaultResume() {
  const resumes = listResumes(db);
  if (resumes.length === 0) {
    const id = createResume(db, "Primary Resume");
    return id;
  }
  return resumes[0].id;
}

app.setName(APP_NAME);

app.whenReady().then(() => {
  initDatabase();
  createWindow();

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
  }
});

const sanitizeFileName = (name) =>
  name
    .replace(/[^a-zA-Z0-9_-]/g, "_")
    .replace(/_+/g, "_")
    .replace(/^_+|_+$/g, "");

const buildDefaultExportName = (fullName, extension) => {
  const safe = sanitizeFileName(fullName || "User");
  return `Sajib_ATS_Resume_${safe}.${extension}`;
};

ipcMain.handle("resumes:list", () => listResumes(db));

ipcMain.handle("resumes:create", (_event, name) => {
  const id = createResume(db, name || "Primary Resume");
  return id;
});

ipcMain.handle("resumes:delete", (_event, id) => {
  deleteResume(db, id);
  return true;
});

ipcMain.handle("resumes:get", (_event, id) => {
  const resume = getResume(db, id);
  return hydrateResume(resume);
});

ipcMain.handle("resumes:ensure-default", () => {
  const id = ensureDefaultResume();
  const resume = getResume(db, id);
  return hydrateResume(resume);
});

ipcMain.handle("resumes:save", (_event, id, payload) => {
  saveAll(db, id, payload);
  const resume = getResume(db, id);
  return hydrateResume(resume);
});

ipcMain.handle("resumes:import", async () => {
  const result = await dialog.showOpenDialog(mainWindow, {
    title: "Import Resume",
    properties: ["openFile"],
    filters: [
      { name: "Resume Files", extensions: ["pdf", "docx", "txt"] }
    ]
  });

  if (result.canceled || !result.filePaths.length) {
    return { canceled: true };
  }

  const filePath = result.filePaths[0];
  const fileBuffer = fs.readFileSync(filePath);
  const extension = path.extname(filePath).toLowerCase();
  let rawText = "";

  if (extension === ".pdf") {
    const parsed = await pdfParse(fileBuffer);
    rawText = parsed.text || "";
  } else if (extension === ".docx") {
    const parsed = await mammoth.extractRawText({ buffer: fileBuffer });
    rawText = parsed.value || "";
  } else if (extension === ".txt") {
    rawText = fileBuffer.toString("utf8");
  }

  const parsedResume = parseResumeText(rawText);
  return {
    canceled: false,
    fileName: path.basename(filePath),
    rawText,
    parsed: parsedResume
  };
});

ipcMain.handle("resumes:export", async (_event, payload) => {
  const format = payload.format;
  const plainText = payload.plainText || "";
  const fullName = payload.fullName || "User";
  const extension = format === "docx" ? "docx" : format === "pdf" ? "pdf" : "txt";

  const result = await dialog.showSaveDialog(mainWindow, {
    title: "Export Resume",
    defaultPath: path.join(
      app.getPath("documents"),
      buildDefaultExportName(fullName, extension)
    ),
    filters: [{ name: "Resume", extensions: [extension] }]
  });

  if (result.canceled || !result.filePath) {
    return { canceled: true };
  }

  if (format === "txt") {
    fs.writeFileSync(result.filePath, plainText, "utf8");
  }

  if (format === "pdf") {
    await new Promise((resolve, reject) => {
      const doc = new PDFDocument({ margin: 50, size: "A4" });
      const stream = fs.createWriteStream(result.filePath);
      doc.pipe(stream);
      doc.font("Helvetica").fontSize(11).text(plainText, {
        width: 500,
        align: "left"
      });
      doc.end();
      stream.on("finish", resolve);
      stream.on("error", reject);
    });
  }

  if (format === "docx") {
    const lines = plainText.split(/\r?\n/);
    const paragraphs = lines.map((line) =>
      new Paragraph({
        children: [new TextRun(line)],
        spacing: { after: 120 }
      })
    );
    const doc = new Document({
      sections: [{ properties: {}, children: paragraphs }]
    });
    const buffer = await Packer.toBuffer(doc);
    fs.writeFileSync(result.filePath, buffer);
  }

  return { canceled: false, path: result.filePath };
});

ipcMain.handle("versions:list", (_event, resumeId) => listVersions(db, resumeId));

ipcMain.handle("versions:create", (_event, resumeId, name, data) => {
  const id = createVersion(db, resumeId, name, data);
  return id;
});

ipcMain.handle("versions:get", (_event, id) => {
  const version = getVersion(db, id);
  if (!version) return null;
  return {
    ...version,
    data: JSON.parse(version.data)
  };
});

ipcMain.handle("versions:delete", (_event, id) => {
  deleteVersion(db, id);
  return true;
});

ipcMain.handle("coverletters:list", (_event, resumeId) =>
  listCoverLetters(db, resumeId)
);

ipcMain.handle("coverletters:get", (_event, id) => getCoverLetter(db, id));

ipcMain.handle("coverletters:save", (_event, resumeId, payload) => {
  const id = saveCoverLetter(db, resumeId, payload);
  return getCoverLetter(db, id);
});

ipcMain.handle("coverletters:delete", (_event, id) => {
  deleteCoverLetter(db, id);
  return true;
});
