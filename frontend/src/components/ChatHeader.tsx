import { type JSX } from "react";
import { IoIosArrowUp as ArrowUpIcon } from "react-icons/io";

type Props = {
  open: boolean;
  setOpen: (v: boolean) => void;
};

export default function ChatHeader({ open, setOpen }: Props): JSX.Element {
  return (
    <div className="flex items-center justify-between px-3 py-2">
      <div className="flex items-center gap-2">
        <img
          src="https://api.dicebear.com/9.x/bottts/svg?baseColor=4e008e&mouth=smile02&texture[]&top=antenna,antennaCrooked&seed=Ryan"
          alt="Chatbot Avatar"
          draggable={false}
          className="w-8 h-8 rounded-full"
        />
        <h1 className="font-semibold text-sm">Chatbot</h1>
      </div>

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
    </div>
  );
}
