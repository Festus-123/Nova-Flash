"use client";

import { useState } from "react";
import { FaStop } from "react-icons/fa";
import { FiCopy, FiMenu, FiSearch, FiShare } from "react-icons/fi";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

const ApiUrl = process.env.NEXT_PUBLIC_API_URL;

const Home = () => {
  const [query, setQuery] = useState<string>("");
  const [result, setResult] = useState<{ response: string } | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [question, setQuestion] = useState<string>("")
  

  const handleResearch = async (e:  React.ChangeEvent<HTMLFormElement>) => {
    e.preventDefault();

    setLoading(true);
    setQuestion(query)
    setQuery("")
    try {
      
      const res = await fetch(`${ApiUrl}/research`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          query: query,
        }),
      });

      if(!res.ok) throw Error(`Error`)
      
      const data = await res.json();
        
      setResult(data);
      // setQuery("");
      setLoading(false);
      console.log(data);
    } catch (error) {
      console.error("Error:", error)
      setLoading(false)
    }
  };

  return (
    <div className="min-h-screen mx-auto flex flex-col gap-10 items-center justify-center p-4 bg-gray-50">
      <div className="max-w-4xl mx-auto w-full px-6 py-10">
        {result ? (
          <div className="flex flex-col gap-4">
            <div className="place-self-end bg-gray-100 p-4 rounded-full max-w-xl">{question}</div>
          <article className="prose prose-neutral max-w-none">
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              components={{
                h1: ({ children }) => (
                  <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-neutral-900 mb-6">
                    {children}
                  </h1>
                ),

                h2: ({ children }) => (
                  <h2 className="text-2xl font-semibold text-neutral-900 mt-10 mb-4">
                    {children}
                  </h2>
                ),

                h3: ({ children }) => (
                  <h3 className="text-xl font-semibold text-neutral-800 mt-8 mb-3">
                    {children}
                  </h3>
                ),

                p: ({ children }) => (
                  <p className="text-[16px] md:text-[17px] leading-8 text-neutral-700 mb-5">
                    {children}
                  </p>
                ),

                ul: ({ children }) => (
                  <ul className="my-5 ml-6 space-y-3 list-disc text-neutral-700">
                    {children}
                  </ul>
                ),

                ol: ({ children }) => (
                  <ol className="my-5 ml-6 space-y-3 list-decimal text-neutral-700">
                    {children}
                  </ol>
                ),

                li: ({ children }) => (
                  <li className="pl-2 leading-7">{children}</li>
                ),

                strong: ({ children }) => (
                  <strong className="font-semibold text-neutral-900">
                    {children}
                  </strong>
                ),

                blockquote: ({ children }) => (
                  <blockquote className="border-l-4 border-neutral-300 pl-5 my-6 italic text-neutral-600">
                    {children}
                  </blockquote>
                ),

                hr: () => <hr className="my-10 border-neutral-200" />,

                code: ({ children }) => (
                  <code className="rounded-md bg-gray-100 p-4 text-sm font-mono text-neutral-800">
                    {children}
                  </code>
                ),

                a: ({ href, children }) => (
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-medium text-neutral-900 underline underline-offset-4 hover:text-neutral-500"
                  >
                    {children}
                  </a>
                ),
              }}
            >
              {result.response}
            </ReactMarkdown>
            { !loading && (
              <div className="flex items-center gap-4 mt-4">
                <FiCopy />
                <FiShare />
                <FiMenu />
              </div>
            )}
          </article>
          </div>
        ) : (
          <div className="min-h-[50vh] flex items-center justify-center">
            <div className="text-center">
              <h1 className="text-4xl md:text-5xl font-semibold tracking-tight text-neutral-900">
                Hi there.
              </h1>

              <p className="mt-4 text-lg text-neutral-500">
                What can I help you research today?
              </p>
            </div>
          </div>
        )}
      </div>

      {loading && (
        <p className="font-mono text-gray-500 text-lg font-bold animate-bounce transition-all duration-300">
          ...
        </p>
      )}

      {/* Respose */}

      {/* Search */}
      <div className="sticky bottom-5 mt-10">
        <form
          onSubmit={handleResearch}
          className="w-full md:w-3xl relative rounded-full bg-white hover:shadow-md"
        >
          <textarea
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="research anything"
            className="p-4 rounded-full w-full min-h-20 max-h-45 overflow-y-auto  text-black font-mono border-none outline-none "
          />
          <button
            type="submit"
            disabled={loading}
            className="w-10 h-10 flex items-center justify-center text-xl rounded-full bg-black/80 text-white absolute right-2 bottom-2 cursor-pointer"
          >
            {loading ? <FaStop /> : <FiSearch /> }
          </button>
        </form>
      </div>
    </div>
  );
};

export default Home;
