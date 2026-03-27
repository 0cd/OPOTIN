import { useState, type SyntheticEvent } from "react";
import { IoIosLogIn as LoginIcon } from "react-icons/io";
import { LuRefreshCw as RefreshIcon } from "react-icons/lu";
import {
  MdVisibility as ShownIcon,
  MdVisibilityOff as HiddenIcon,
} from "react-icons/md";

type AdminTokenFormProps = {
  onSubmitToken: (token: string) => Promise<void>;
  isLoading: boolean;
  errorMessage: string | null;
};

export default function AdminTokenForm({
  onSubmitToken,
  isLoading,
  errorMessage,
}: AdminTokenFormProps) {
  const [tokenInput, setTokenInput] = useState("");
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);

  const handleSubmit = async (event: SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault();
    const token = tokenInput.trim();
    if (!token || isLoading) {
      return;
    }

    await onSubmitToken(token);
  };

  return (
    <div className="w-full overflow-hidden flex items-center justify-center px-4 py-[15vh]">
      <section className="w-full max-w-xl bg-white shadow-xl border border-(--primary)/10 p-6 sm:p-8">
        <div className="mb-6">
          <div className="flex gap-2 items-center">
            <img
              src="https://api.dicebear.com/9.x/bottts/svg?baseColor=4e008e&mouth=smile02&texture[]&top=antenna,antennaCrooked&seed=Ryan"
              alt="Chatbot Avatar"
              draggable={false}
              className="w-8 h-8 rounded-full"
            />
            <h1 className="text-2xl sm:text-3xl font-bold text-(--primary)">
              Opotin Admin Dashboard
            </h1>
          </div>

          <p className="text-sm sm:text-base text-slate-600 mt-2">
            Enter the admin password to load chatbot feedback statistics.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="space-y-1">
            <label
              htmlFor="admin-token"
              className="block text-sm font-semibold text-slate-700"
            >
              Admin password
            </label>

            <div className="relative">
              <input
                id="admin-token"
                type={isPasswordVisible ? "text" : "password"}
                value={tokenInput}
                onChange={(event) => setTokenInput(event.target.value)}
                placeholder="Enter your admin password"
                className="w-full px-4 py-3 rounded border border-slate-300 focus:outline-none focus:ring-2 focus:ring-(--primary-light) focus:border-(--primary)"
                autoComplete="off"
              />
              <button
                aria-label={
                  isPasswordVisible ? "Hide password" : "Show Password"
                }
                type="button"
                onClick={() => setIsPasswordVisible((visible) => !visible)}
                className="absolute cursor-pointer inset-y-0 right-0 p-3 flex items-center text-slate-500 hover:text-(--primary-light) focus:outline-none"
              >
                {isPasswordVisible ? (
                  <ShownIcon size={24} />
                ) : (
                  <HiddenIcon size={24} />
                )}
              </button>
            </div>
          </div>

          {errorMessage ? (
            <div className="rounded border border-red-300 bg-red-50 text-red-700 px-4 py-3 text-sm">
              {errorMessage}
            </div>
          ) : null}

          <button
            aria-label="Submit admin token"
            type="submit"
            disabled={isLoading || tokenInput.trim().length === 0}
            className="w-full sm:w-auto ml-auto px-6 py-3 rounded cursor-pointer bg-(--primary) text-white flex gap-3 font-semibold hover:bg-(--primary-light) disabled:opacity-50 disabled:pointer-events-none transition-colors"
          >
            {isLoading ? (
              <RefreshIcon size={20} className="animate-spin" />
            ) : (
              <LoginIcon size={24} />
            )}
            {isLoading ? "Loading statistics..." : "Enter Dashboard"}
          </button>
        </form>
      </section>
    </div>
  );
}
