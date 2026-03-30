'use client'

import React, {
  Dispatch,
  SetStateAction,
  useState,
  DragEvent,
  FormEvent,
} from "react";
// import { FiPlus, FiTrash } from "react-icons/fi";
import { motion } from "motion/react";
// import { FaFire } from "react-icons/fa";

export const KanbanBoard = () => {
  return (
    <div className="h-full w-full bg-neutral-900 text-neutral-50">
      <Board />
    </div>
  );
};

const Board = () => {
  const [cards, setCards] = useState(DEFAULT_CARDS);

  return (
    <>
    <div className="bg-card text-card-foreground flex flex-col rounded-xl border shadow-sm">
    <div className=" grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-4 h-full w-full gap-3 px-6 pb-10  pt-8">
      
      <Column
        title="In Progress"
        column="inprogress"
        headingColor="text-yellow-200"
        cards={cards}
        setCards={setCards}
      />
      <Column
        title="Not Started"
        column="notstarted"
        headingColor="text-blue-200"
        cards={cards}
        setCards={setCards}
      />
      <Column
        title="Backburner"
        column="backburner"
        headingColor="text-neutral-500"
        cards={cards}
        setCards={setCards}
      />
      <Column
        title="Completed"
        column="completed"
        headingColor="text-emerald-200"
        cards={cards}
        setCards={setCards}
      />
      
    </div>
    <div className="w-full h-full px-8 py-12">
      <BurnBarrel setCards={setCards} />
    </div></div>
    </>
  );
};

type ColumnProps = {
  title: string;
  headingColor: string;
  cards: CardType[];
  column: ColumnType;
  setCards: Dispatch<SetStateAction<CardType[]>>;
};

const Column = ({
  title,
  headingColor,
  cards,
  column,
  setCards,
}: ColumnProps) => {
  const [active, setActive] = useState(false);

  const handleDragStart = (e: DragEvent, card: CardType) => {
    e.dataTransfer.setData("cardId", card.id);
  };

  const handleDragEnd = (e: DragEvent) => {
    const cardId = e.dataTransfer.getData("cardId");

    setActive(false);
    clearHighlights();

    const indicators = getIndicators();
    const { element } = getNearestIndicator(e, indicators);

    const before = element.dataset.before || "-1";

    if (before !== cardId) {
      let copy = [...cards];

      let cardToTransfer = copy.find((c) => c.id === cardId);
      if (!cardToTransfer) return;
      cardToTransfer = { ...cardToTransfer, column };

      copy = copy.filter((c) => c.id !== cardId);

      const moveToBack = before === "-1";

      if (moveToBack) {
        copy.push(cardToTransfer);
      } else {
        const insertAtIndex = copy.findIndex((el) => el.id === before);
        if (insertAtIndex === undefined) return;

        copy.splice(insertAtIndex, 0, cardToTransfer);
      }

      setCards(copy);
    }
  };

  const handleDragOver = (e: DragEvent) => {
    e.preventDefault();
    highlightIndicator(e);

    setActive(true);
  };

  const clearHighlights = (els?: HTMLElement[]) => {
    const indicators = els || getIndicators();

    indicators.forEach((i) => {
      i.style.opacity = "0";
    });
  };

  const highlightIndicator = (e: DragEvent) => {
    const indicators = getIndicators();

    clearHighlights(indicators);

    const el = getNearestIndicator(e, indicators);

    el.element.style.opacity = "1";
  };

  const getNearestIndicator = (e: DragEvent, indicators: HTMLElement[]) => {
    const DISTANCE_OFFSET = 50;

    const el = indicators.reduce(
      (closest, child) => {
        const box = child.getBoundingClientRect();

        const offset = e.clientY - (box.top + DISTANCE_OFFSET);

        if (offset < 0 && offset > closest.offset) {
          return { offset: offset, element: child };
        } else {
          return closest;
        }
      },
      {
        offset: Number.NEGATIVE_INFINITY,
        element: indicators[indicators.length - 1],
      }
    );

    return el;
  };

  const getIndicators = () => {
    return Array.from(
      document.querySelectorAll(
        `[data-column="${column}"]`
      ) as unknown as HTMLElement[]
    );
  };

  const handleDragLeave = () => {
    clearHighlights();
    setActive(false);
  };

  const filteredCards = cards.filter((c) => c.column === column);

  return (
    <div className="max-w-full">
      <div className="mb-3 flex items-center justify-between">
        <h3 className={`font-medium ${headingColor}`}>{title}</h3>
        <span className="rounded text-sm text-neutral-400">
          {filteredCards.length}
        </span>
      </div>
      <div
        onDrop={handleDragEnd}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        className={`h-full w-full transition-colors ${
          active ? "bg-neutral-800/50" : "bg-neutral-800/0"
        }`}
      >
        {filteredCards.map((c) => {
          return <Card key={c.id} {...c} handleDragStart={handleDragStart} />;
        })}
        <DropIndicator beforeId={null} column={column} />
        <AddCard column={column} setCards={setCards} />
      </div>
    </div>
  );
};

type CardProps = CardType & {
  handleDragStart: Function;
};

const Card = ({ title, id, column, handleDragStart }: CardProps) => {
  return (
    <>
      <DropIndicator beforeId={id} column={column} />
      <motion.div
        layout
        layoutId={id}
        draggable="true"
        onDragStart={(e) => handleDragStart(e, { title, id, column })}
        className="cursor-grab rounded border border-neutral-700 bg-neutral-800 p-3 active:cursor-grabbing"
      >
        <p className="text-sm text-neutral-100">{title}</p>
      </motion.div>
    </>
  );
};

type DropIndicatorProps = {
  beforeId: string | null;
  column: string;
};

const DropIndicator = ({ beforeId, column }: DropIndicatorProps) => {
  return (
    <div
      data-before={beforeId || "-1"}
      data-column={column}
      className="my-0.5 h-0.5 w-full bg-violet-400 opacity-0"
    />
  );
};

const BurnBarrel = ({
  setCards,
}: {
  setCards: Dispatch<SetStateAction<CardType[]>>;
}) => {
  const [active, setActive] = useState(false);

  const handleDragOver = (e: DragEvent) => {
    e.preventDefault();
    setActive(true);
  };

  const handleDragLeave = () => {
    setActive(false);
  };

  const handleDragEnd = (e: DragEvent) => {
    const cardId = e.dataTransfer.getData("cardId");

    setCards((pv) => pv.filter((c) => c.id !== cardId));

    setActive(false);
  };

  return (
    <div className="relative">
    <div
      onDrop={handleDragEnd}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      className={`absolute right-0 -bottom-8 h-16 w-30 shrink-0 justify-items-end place-content-center text-3xl ${
        active
          ? "font-red-800 text-red-500"
          : "border-neutral-500 text-neutral-500"
      }`}
    >
      {active ? 
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80" fill="currentColor" id="Trash-Fill--Streamline-Phosphor-Fill" height="48" width="48">
          <path d="M73.16921875 12.86153125h-15.07690625v-3.015375c0 -4.9960625 -4.05009375 -9.046156250000001 -9.046156250000001 -9.046156250000001H30.95384375c-4.9960625 0 -9.046156250000001 4.05009375 -9.046156250000001 9.046156250000001v3.015375H6.830781249999999c-2.32125 0 -3.7720312499999995 2.5128125 -2.61140625 4.52309375 0.538625 0.93290625 1.53415625 1.507625 2.61140625 1.5076875h3.015375v54.27690625c0 3.33059375 2.70015625 6.030625 6.03075 6.03078125h48.24615625c3.33059375 -0.00015625 6.03078125 -2.7001874999999997 6.03078125 -6.03078125V18.8923125h3.015375c2.32125 0 3.7720312499999995 -2.5128125 2.61140625 -4.52309375 -0.538625 -0.93290625 -1.53415625 -1.507625 -2.61140625 -1.5076875Zm-39.2 45.23078124999999c0 2.32125 -2.5128125 3.7720312499999995 -4.5230625 2.61140625 -0.93296875 -0.5386562500000001 -1.5076875 -1.534125 -1.5076875 -2.61140625v-24.12309375c0 -2.32121875 2.5128125 -3.772 4.5230625 -2.6113750000000002 0.93296875 0.538625 1.5076875 1.5340937499999998 1.5076875 2.6113750000000002Zm18.092312500000002 0c0 2.32125 -2.5128125 3.7720312499999995 -4.5230625 2.61140625 -0.93296875 -0.5386562500000001 -1.5076875 -1.534125 -1.5076875 -2.61140625v-24.12309375c0 -2.32121875 2.5128125 -3.772 4.5230625 -2.6113750000000002 0.93296875 0.538625 1.5076875 1.5340937499999998 1.5076875 2.6113750000000002Zm0 -45.23078124999999H27.93846875v-3.015375c0 -1.66540625 1.34996875 -3.01546875 3.015375 -3.015375h18.092312500000002c1.6653437500000001 0 3.015375 1.35003125 3.015375 3.015375Z" strokeWidth="0.3125"></path> </svg>
  
            :   
  
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80" fill="currentColor" id="Trash-Fill--Streamline-Phosphor-Fill" height="48" width="48">
          <path d="M73.16921875 12.86153125h-15.07690625v-3.015375c0 -4.9960625 -4.05009375 -9.046156250000001 -9.046156250000001 -9.046156250000001H30.95384375c-4.9960625 0 -9.046156250000001 4.05009375 -9.046156250000001 9.046156250000001v3.015375H6.830781249999999c-2.32125 0 -3.7720312499999995 2.5128125 -2.61140625 4.52309375 0.538625 0.93290625 1.53415625 1.507625 2.61140625 1.5076875h3.015375v54.27690625c0 3.33059375 2.70015625 6.030625 6.03075 6.03078125h48.24615625c3.33059375 -0.00015625 6.03078125 -2.7001874999999997 6.03078125 -6.03078125V18.8923125h3.015375c2.32125 0 3.7720312499999995 -2.5128125 2.61140625 -4.52309375 -0.538625 -0.93290625 -1.53415625 -1.507625 -2.61140625 -1.5076875Zm-39.2 45.23078124999999c0 2.32125 -2.5128125 3.7720312499999995 -4.5230625 2.61140625 -0.93296875 -0.5386562500000001 -1.5076875 -1.534125 -1.5076875 -2.61140625v-24.12309375c0 -2.32121875 2.5128125 -3.772 4.5230625 -2.6113750000000002 0.93296875 0.538625 1.5076875 1.5340937499999998 1.5076875 2.6113750000000002Zm18.092312500000002 0c0 2.32125 -2.5128125 3.7720312499999995 -4.5230625 2.61140625 -0.93296875 -0.5386562500000001 -1.5076875 -1.534125 -1.5076875 -2.61140625v-24.12309375c0 -2.32121875 2.5128125 -3.772 4.5230625 -2.6113750000000002 0.93296875 0.538625 1.5076875 1.5340937499999998 1.5076875 2.6113750000000002Zm0 -45.23078124999999H27.93846875v-3.015375c0 -1.66540625 1.34996875 -3.01546875 3.015375 -3.015375h18.092312500000002c1.6653437500000001 0 3.015375 1.35003125 3.015375 3.015375Z" strokeWidth="0.3125"></path>
        </svg>}
        {/* {active ? <FaFire className="animate-bounce" /> : <FiTrash />} */}
    </div>
    </div>
  );
};

type AddCardProps = {
  column: ColumnType;
  setCards: Dispatch<SetStateAction<CardType[]>>;
};

const AddCard = ({ column, setCards }: AddCardProps) => {
  const [text, setText] = useState("");
  const [adding, setAdding] = useState(false);

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!text.trim().length) return;

    const newCard = {
      column,
      title: text.trim(),
      id: Math.random().toString(),
    };

    setCards((pv) => [...pv, newCard]);

    setAdding(false);
  };

  return (
    <>
      {adding ? (
        <motion.form layout onSubmit={handleSubmit}>
          <textarea
            onChange={(e) => setText(e.target.value)}
            autoFocus
            placeholder="Add new task..."
            className="w-full rounded border border-violet-400 bg-violet-400/20 p-3 text-sm text-neutral-50 placeholder-violet-300 focus:outline-0"
          />
          <div className="mt-1.5 flex items-center justify-end gap-1.5">
            <button
              onClick={() => setAdding(false)}
              className="px-3 py-1.5 text-xs text-neutral-400 transition-colors hover:text-neutral-50"
            >
              Close
            </button>
            <button
              type="submit"
              className="flex items-center gap-1.5 rounded bg-neutral-50 px-3 py-1.5 text-xs text-neutral-950 transition-colors hover:bg-neutral-300"
            >
              <span>Add</span>
              {/* <FiPlus /> */}+
            </button>
          </div>
        </motion.form>
      ) : (
        <motion.button
          layout
          onClick={() => setAdding(true)}
          className="flex w-full items-center gap-1.5 px-3 py-1.5 text-xs text-neutral-400 transition-colors hover:text-neutral-50"
        >
          <span>+ Add New</span>
          
        </motion.button>
      )}
    </>
  );
};

type ColumnType = "inprogress" | "notstarted" | "backburner" | "completed";

type CardType = {
  title: string;
  id: string;
  column: ColumnType;
};

const DEFAULT_CARDS: CardType[] = [
  // backburner
  // { title: "Apply to jobs and update your resumes on LlinkIn and Indeed", id: "1", column: "backburner" },
  { title: "Clean room", id: "2", column: "backburner" },
  { title: "Used treadmill 3x per week", id: "3", column: "backburner" },
  { title: "Fix lawnmower and trimmer", id: "4", column: "backburner" },
  // inprogress
  {
    title: "Apply to jobs and update your resumes on LlinkIn and Indeed",
    id: "5",
    column: "inprogress",
  },
  { title: "Create a Tailwind boilerplate and look into installing Vite", id: "6", column: "inprogress" },
  // { title: "Sync with product on Q3 roadmap", id: "7", column: "inprogress" },

  // notstarted
  {
    title: "Update portfolio website",
    id: "7",
    column: "notstarted",
  },
  {
    title: "New hero section on Madi's website",
    id: "8",
    column: "notstarted",
  },
  { title: "Do AI Coursera courses", id: "9", column: "notstarted" },
  // completed
  {
    title: "Have existential crisis",
    id: "10",
    column: "completed",
  },
];