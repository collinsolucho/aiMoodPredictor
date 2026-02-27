import { Form, useActionData, useNavigation } from "react-router";

export function meta() {
  return [
    { title: "AI JOURNAL" },
    { name: "description", content: "Welcome to AI JOURNAL!" },
  ];
}

export async function action({ request }) {
  let formData = await request.formData();
  let userText = formData.get("text");

  // 1. Call OpenRouter
  const response = await fetch(
    "https://openrouter.ai/api/v1/chat/completions",
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`, // Store your key in .env
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-2.0-flash-001", // Or any model you prefer
        messages: [
          {
            role: "system",
            content:
              "Analyze the user's input. Return ONLY a JSON object with two keys: 'mood' (one word) and 'explanation' (one short sentence).",
          },
          { role: "user", content: userText },
        ],
        response_format: { type: "json_object" }, // Ensures the AI speaks JSON
      }),
    }
  );

  const data = await response.json();
  const aiResult = JSON.parse(data.choices[0].message.content);

  console.log(aiResult); // You'll see { mood: "...", explanation: "..." } in your terminal

  // For now, we return the data to the UI
  return { aiResult };
}

export default function Home() {
  let data = useActionData(); // This gets the AI result from the action above
  let navigation = useNavigation(); // To show a "loading" state
  let isSubmitting = navigation.state === "submitting";
  return (
    <main className="rounded-full bg-conic-180 from-indigo-600 via-indigo-50 to-indigo-600 max-w-full lg:max-w-6xl mx-auto min-h-screen  flex flex-col justify-center items-center text-center px-4">
      <h1 className="text-3xl md:text-4xl font-bold mb-6">
        WELCOME TO AI JOURNAL
      </h1>

      <Form method="post" className="w-full max-w-md">
        <h2 className="mb-4 text-lg font-medium">
          Type your message for AI to predict your mood
        </h2>

        <textarea
          name="text"
          cols="7"
          className="border-2 w-full p-2 rounded-md mb-3 focus:outline-none focus:ring-2 focus:ring-amber-400"
          aria-label="add how your feelings"
          id="text"
          placeholder="Explain how you feel..."
        ></textarea>

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full border-2 p-2 rounded-lg hover:bg-amber-100 duration-300 ease-in"
        >
          {isSubmitting ? "Your Answer Right Away ...." : "Submit"}
        </button>
      </Form>
      {/* NEW: Result Section */}
      {data?.aiResult && (
        <div className="mt-8 p-6 border-2 border-amber-400 rounded-xl bg-amber-50 animate-in fade-in zoom-in duration-500">
          <h3 className="text-2xl font-bold uppercase tracking-widest text-amber-700">
            {data.aiResult.mood}
          </h3>
          <p className="text-gray-600 mt-2">{data.aiResult.explanation}</p>
        </div>
      )}
    </main>
  );
}
