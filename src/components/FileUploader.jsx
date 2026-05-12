import { useRef } from "react";
import Papa from "papaparse";

export default function FileUploader({ onDataLoaded }) {
  const inputRef = useRef();

  const handleFile = (file) => {
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
      onDataLoaded(results.data, file.name);
    },
    });
  };

  const handleDrop = (e) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  };

  return (
    <div
      onDrop={handleDrop}
      onDragOver={(e) => e.preventDefault()}
      onClick={() => inputRef.current.click()}
      style={{
        border: "2px dashed #f59e0b",
        borderRadius: "8px",
        padding: "48px",
        textAlign: "center",
        cursor: "pointer",
        color: "#94a3b8",
      }}
    >
      <p>Drop your CSV here or click to upload</p>
      <input
        ref={inputRef}
        type="file"
        accept=".csv"
        style={{ display: "none" }}
        onChange={(e) => handleFile(e.target.files[0])}
      />
    </div>
  );
}