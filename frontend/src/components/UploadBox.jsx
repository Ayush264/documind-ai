import { useState } from "react";
import api from "../api/api";

function UploadBox() {
  const [file, setFile] = useState(null);

  const uploadFile = async () => {
    const formData = new FormData();
    formData.append("file", file);

    await api.post("/upload/", formData);

    alert("File uploaded successfully");
  };

  return (
    <div>
      <input
        type="file"
        onChange={(e) => setFile(e.target.files[0])}
      />

      <button onClick={uploadFile}>
        Upload
      </button>
    </div>
  );
}

export default UploadBox;