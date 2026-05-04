import express from "express";
import fetch from "node-fetch";
import OpenAI from "openai";

const app = express();
app.use(express.json());

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

const NEWS_API_KEY = process.env.NEWS_API_KEY;

app.post("/analyze", async (req, res) => {
  const { stock, pct } = req.body;

  try {
    const newsRes = await fetch(
      `https://newsapi.org/v2/everything?q=${stock}&pageSize=5&apiKey=${NEWS_API_KEY}`
    );

    const newsData = await newsRes.json();

    let headlines = "No recent news";

    if (newsData.articles && newsData.articles.length > 0) {
      headlines = newsData.articles
        .slice(0, 5)
        .map(a => "- " + a.title)
        .join("\n");
    }

    const prompt = `
Analyze stock ${stock}

Return: ${pct}%

News:
${headlines}

Give:
- Sentiment
- Reason
- Strategy
`;

    const ai = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [{ role: "user", content: prompt }]
    });

    res.json({ result: ai.choices[0].message.content });

  } catch (err) {
    res.json({ result: "Error analyzing stock" });
  }
});

app.listen(3000, () => console.log("Server running"));
