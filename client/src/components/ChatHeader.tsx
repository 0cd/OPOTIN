import { type JSX } from "react";
import { IoIosArrowUp as ArrowUpIcon } from "react-icons/io";
import { RiChatDeleteLine as ClearIcon } from "react-icons/ri";
import Tooltip from "./Tooltip";

type Props = {
  open: boolean;
  setOpen: (v: boolean) => void;
  clearChat: () => void;
  isMobile?: boolean;
};

export default function ChatHeader({
  open,
  setOpen,
  clearChat,
  isMobile = false,
}: Props): JSX.Element {
  return (
    <div
      className={`flex items-center justify-between px-3 pb-2 ${isMobile ? "pt-0" : "pt-2"} border-b border-gray-200 bg-white`}
    >
      <div className="flex items-center gap-2">
        <img
          src="https://api.dicebear.com/9.x/bottts/svg?baseColor=4e008e&mouth=smile02&texture[]&top=antenna,antennaCrooked&seed=Ryan"
          alt="Chatbot Avatar"
          draggable={false}
          className="w-8 h-8 rounded-full"
        />

        <h1 className="font-bold text-sm">Opotin Chatbot</h1>
      </div>

      <div className="flex items-center gap-1 h-8">
        <Tooltip content="Clear chat history" position="top">
          <button
            aria-label="Clear chat history"
            className="text-sm p-1.5 group rounded hover:bg-red-100 cursor-pointer"
            onClick={clearChat}
          >
            <ClearIcon size={20} className="group-hover:text-red-600" />
          </button>
        </Tooltip>

        <Tooltip content={open ? "Minimize" : "Maximize"} position="top">
          <button
            aria-label={open ? "Minimize" : "Maximize"}
            className="text-sm p-1.5 rounded hover:bg-gray-100 cursor-pointer"
            onClick={() => setOpen(!open)}
          >
            <ArrowUpIcon
              size={20}
              className={`${open ? "rotate-180" : ""} transition-transform duration-300 ease-in-out`}
            />
          </button>
        </Tooltip>
      </div>
    </div>
  );
}
