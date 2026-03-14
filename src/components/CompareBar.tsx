import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";
import { useCompare } from "@/context/CompareContext";
import { Link } from "react-router-dom";

export function CompareBar() {
  const { items, removeItem, clearAll } = useCompare();

  return (
    <AnimatePresence>
      {items.length > 0 && (
        <motion.div
          initial={{ y: 100 }}
          animate={{ y: 0 }}
          exit={{ y: 100 }}
          transition={{ duration: 0.25, ease: [0.2, 0, 0, 1] }}
          className="fixed bottom-0 md:bottom-6 left-1/2 -translate-x-1/2 z-50 w-full max-w-2xl px-4 pb-4 md:pb-0"
        >
          <div className="bg-zinc-900 text-zinc-50 rounded-xl shadow-2xl p-4 flex items-center justify-between gap-4">
            <div className="flex gap-3">
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  className="relative w-14 h-14 md:w-16 md:h-16 rounded border border-zinc-700 bg-zinc-800 flex items-center justify-center overflow-hidden"
                >
                  {items[i] ? (
                    <>
                      <img
                        src={items[i].media[0]?.url}
                        className="object-cover w-full h-full"
                        alt={items[i].name}
                      />
                      <button
                        onClick={() => removeItem(items[i].id)}
                        className="absolute -top-1 -right-1 h-4 w-4 bg-zinc-600 rounded-full flex items-center justify-center hover:bg-zinc-500"
                      >
                        <X className="h-2.5 w-2.5" />
                      </button>
                    </>
                  ) : (
                    <span className="text-zinc-600 text-xs">+</span>
                  )}
                </div>
              ))}
            </div>
            <div className="flex flex-col gap-2">
              <Link
                to={`/compare?ids=${items.map((i) => i.id).join(",")}`}
                className="bg-primary px-5 py-2 rounded text-xs font-bold hover:bg-primary/90 transition-colors text-center text-primary-foreground"
              >
                COMPARE ({items.length})
              </Link>
              <button
                onClick={clearAll}
                className="text-[10px] text-zinc-400 hover:text-zinc-50 underline transition-colors"
              >
                Clear all
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
