import UploadBox from "../components/UploadBox";
import ChatBox from "../components/ChatBox";

function Home() {
  return (
    <div>
      <h1>AI Document Q&A</h1>

      <UploadBox />
      <ChatBox />
    </div>
  );
}

export default Home;