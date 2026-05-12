import Sidebar from "../components/Sidebar";
import ChatBox from "../components/ChatBox";
import styles from "./Home.module.css";

export default function Home() {
  return (
    <div className={styles.layout}>
      <Sidebar />
      <ChatBox />
    </div>
  );
}
