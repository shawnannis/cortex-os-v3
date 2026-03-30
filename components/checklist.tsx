'use client'

import { AnimatePresence, useAnimate, usePresence } from "motion/react";
import React, { Dispatch, SetStateAction, useEffect, useState } from "react";
import { motion } from "motion/react";

export const Checklist = () => {
  const [todos, setTodos] = useState<TODO[]>([
    {
      id: 1,
      text: "Apply to jobs and update your resumes on LlinkIn and Indeed",
      checked: false,
      time: "5 mins",
    },
    {
      id: 2,
      text: "Create a Tailwind boilerplate and look into installing Vite",
      checked: false,
      time: "10 mins",
    },
    {
      id: 3,
      text: "Do AI Coursera courses",
      checked: false,
      time: "10 mins",
    },
    {
      id: 4,
      text: "Have existential crisis",
      checked: true,
      time: "12 hrs",
    },
    {
      id: 5,
      text: "Feed the cat",
      checked: false,
      time: "1 hrs",
    },
  ]);

  const handleCheck = (id: number) => {
    setTodos((pv) =>
      pv.map((t) => (t.id === id ? { ...t, checked: !t.checked } : t))
    );
  };

  const removeElement = (id: number) => {
    setTodos((pv) => pv.filter((t) => t.id !== id));
  };

  return (
    <section
      className=" bg-zinc-950 pr-4 pt-8 pb-24"
    >
      <div className="mx-auto w-full">
        {/* <Header /> */}
        <Todos
          removeElement={removeElement}
          todos={todos}
          handleCheck={handleCheck}
        />
      </div>
      <Form setTodos={setTodos} />
    </section>
  );
};

// const Header = () => {
//   return (
//     <div className="mb-6">
//       <h1 className="text-xl font-medium text-white">Idea Checklist</h1>
//       <p className="text-zinc-400">Let's see what we've got to do today.</p>
//     </div>
//   );
// };

const Form = ({ setTodos }: { setTodos: Dispatch<SetStateAction<TODO[]>> }) => {
  const [visible, setVisible] = useState(false);

  const [time, setTime] = useState(15);
  const [text, setText] = useState("");
  const [unit, setUnit] = useState<"mins" | "hrs">("mins");

  const handleSubmit = () => {
    if (!text.length) {
      return;
    }

    setTodos((pv) => [
      {
        id: Math.random(),
        text,
        checked: false,
        time: `${time} ${unit}`,
      },
      ...pv,
    ]);

    setTime(15);
    setText("");
    setUnit("mins");
  };

  return (
    <div className="fixed bottom-6 left-1/2 w-full max-w-xl -translate-x-1/2 px-4">
      <AnimatePresence>
        {visible && (
          <motion.form
            initial={{ opacity: 0, y: 25 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 25 }}
            onSubmit={(e: React.FormEvent<HTMLFormElement>) => {
              e.preventDefault();
              handleSubmit();
            }}
            className="mb-6 w-full rounded border border-zinc-700 bg-zinc-900 p-3"
          >
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="What do you need to do?"
              className="h-24 w-full resize-none rounded bg-zinc-900 p-3 text-sm text-zinc-50 placeholder-zinc-500 caret-zinc-50 focus:outline-0"
            />
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <input
                  type="number"
                  className="w-24 rounded bg-zinc-700 px-1.5 py-1 text-sm text-zinc-50 focus:outline-0"
                  value={time}
                  onChange={(e) => setTime(parseInt(e.target.value))}
                />
                <button
                  type="button"
                  onClick={() => setUnit("mins")}
                  className={`rounded px-1.5 py-1 text-xs ${unit === "mins" ? "bg-white text-zinc-950" : "bg-zinc-300/20 text-zinc-300 transition-colors hover:bg-zinc-600 hover:text-zinc-200"}`}
                >
                  mins
                </button>
                <button
                  type="button"
                  onClick={() => setUnit("hrs")}
                  className={`rounded px-1.5 py-1 text-xs ${unit === "hrs" ? "bg-white text-zinc-950" : "bg-zinc-300/20 text-zinc-300 transition-colors hover:bg-zinc-600 hover:text-zinc-200"}`}
                >
                  hrs
                </button>
              </div>
              <div className="flex items-center gap-4">
                <button
                  onClick={() => setVisible(false)}
                  type="button"
                  className="rounded cursor-pointer px-1.5 py-1 text-xs text-white transition-colors hover:bg-green-500"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded cursor-pointer bg-green-400 px-1.5 py-1 text-xs text-zinc-950 font-medium transition-colors hover:bg-[#4de048]"
                >
                  Submit
                </button>
                
              </div>
            </div>
          </motion.form>
        )}
      </AnimatePresence>
      <button
        onClick={() => setVisible((pv) => !pv)}
        className="grid w-full place-content-center rounded-full border border-zinc-700 bg-zinc-900 py-3 text-lg text-white transition-colors hover:bg-zinc-800 active:bg-zinc-900"
      >Add New Task
        {/* <FiPlus
          className={`transition-transform ${visible ? "rotate-45" : "rotate-0"}`}
        /> */}
      </button>
    </div>
  );
};

type TODO = {
  id: number;
  text: string;
  checked: boolean;
  time: string;
};

const Todos = ({
  todos,
  handleCheck,
  removeElement,
}: {
  todos: TODO[];
  handleCheck: Function;
  removeElement: Function;
}) => {
  return (
    <div className="w-full space-y-3">
      <AnimatePresence>
        {todos.map((t) => (
          <Todo
            handleCheck={handleCheck}
            removeElement={removeElement}
            id={t.id}
            key={t.id}
            checked={t.checked}
            time={t.time}
          >
            {t.text}
          </Todo>
        ))}
      </AnimatePresence>
    </div>
  );
};

const Todo = ({
  removeElement,
  handleCheck,
  id,
  children,
  checked,
  time,
}: {
  removeElement: Function;
  handleCheck: Function;
  id: number;
  children: string;
  checked: boolean;
  time: string;
}) => {
  const [isPresent, safeToRemove] = usePresence();
  const [scope, animate] = useAnimate();

  useEffect(() => {
    if (!isPresent) {
      const exitAnimation = async () => {
        animate(
          "p",
          {
            color: checked ? "#6ee7b7" : "#fca5a5",
          },
          {
            ease: "easeIn",
            duration: 0.125,
          }
        );
        await animate(
          scope.current,
          {
            scale: 1.025,
          },
          {
            ease: "easeIn",
            duration: 0.125,
          }
        );

        await animate(
          scope.current,
          {
            opacity: 0,
            x: checked ? 24 : -24,
          },
          {
            delay: 0.75,
          }
        );
        safeToRemove();
      };

      exitAnimation();
    }
  }, [isPresent]);

  return (
    <motion.div
      ref={scope}
      layout
      className="relative flex w-full items-center gap-3 rounded border border-zinc-700 bg-zinc-900 p-3"
    >
      <input
        type="checkbox"
        checked={checked}
        onChange={() => handleCheck(id)}
        className="size-4 accent-green-400"
      />

      <p
        className={`text-white transition-colors ${checked && "text-zinc-400"}`}
      >
        {children}
      </p>
      <div className="ml-auto flex gap-1.5">
        <div className="flex items-center gap-1.5 whitespace-nowrap rounded bg-zinc-800 px-1.5 py-1 text-xs text-zinc-400">
          {/* <FiClock /> */}
          <span>{time}</span>
        </div>
        <button
          onClick={() => removeElement(id)}
          className="rounded bg-red-300/20 px-1.5 py-1 text-xs text-red-300 transition-colors hover:bg-red-600 hover:text-red-200"
        >
          {/* <FiTrash2 /> */}
        </button>
      </div>
    </motion.div>
  );
};