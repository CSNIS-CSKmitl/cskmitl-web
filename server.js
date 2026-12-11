// Node loads production environment variables before importing the application.
process.env.BODY_SIZE_LIMIT ||= "20971520";
await import("./build/index.js");
