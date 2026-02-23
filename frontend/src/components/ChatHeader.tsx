import { type JSX } from "react";
import {
  IoIosClose as ClearIcon,
  IoIosArrowUp as ArrowUpIcon,
} from "react-icons/io";
import Tooltip from "./Tooltip";

type Props = {
  open: boolean;
  setOpen: (v: boolean) => void;
  clearChat: () => void;
};

export default function ChatHeader({
  open,
  setOpen,
  clearChat,
}: Props): JSX.Element {
  return (
    <div className="flex items-center justify-between px-3 py-2 border-b border-gray-200">
      <div className="flex items-center gap-2">
        <img
          src="https://api.dicebear.com/9.x/bottts/svg?baseColor=5d00a8&mouth=smile02&texture[]&top=antenna,antennaCrooked&seed=Ryan"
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
            className="text-sm p-1 group rounded hover:bg-red-100 cursor-pointer"
            onClick={clearChat}
          >
            <ClearIcon size={24} className={`group-hover:text-red-600`} />
          </button>
        </Tooltip>

        <Tooltip content={open ? "Minimize" : "Maximize"} position="top">
          <button
            aria-label={open ? "Minimize" : "Maximize"}
            className="text-sm p-2 rounded hover:bg-gray-100 cursor-pointer"
            onClick={() => setOpen(!open)}
          >
            <ArrowUpIcon
              size={16}
              className={`${open ? "rotate-180" : ""} transition-transform duration-300 ease-in-out`}
            />
          </button>
        </Tooltip>
      </div>
    </div>
  );
}
