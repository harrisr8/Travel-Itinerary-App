import express, { response } from "express";
import bodyParser from "body-parser";
import axios from "axios";
import { GoogleGenAI } from "@google/genai";

const app = express();
const port = 3000;
const API_URL = "https://api.frankfurter.dev/v1/latest";
const ai = new GoogleGenAI({ apiKey: "AIzaSyA7aWMkHqPO4yH78s2_yXE3gshg6TiblOs" });

app.use(bodyParser.urlencoded({ extended: true }));

app.listen(port, () => {
    console.log("Sever running on port 3000")
})

app.get("/", (req, res) => {
    res.render("index.ejs");
})

app.post("/submit-page", async (req, res) => {
  console.log(req.body);
    const target = req.body["destination"];
    try {
        const response = await axios.get(`${API_URL}?base=USD&symbols=${target}`);
        const result = response.data;
        let budget = Object.values(result.rates)[0] * req.body.budget;

        const aiResponse = await ai.models.generateContent({
          model: "gemini-3-flash-preview",
          contents: `give me 10 things to do for a ${req.body.duration} day trip to ${req.body.destination} with a budget of ${budget}. 
          Add a new line after each idea`
        });

        res.render("index.ejs", 
        { itinerary: 
            {
                tcurrency: Object.keys(result.rates)[0],
                budget: budget,
                plan: aiResponse.text
            } 
        });
      } catch (error) {
        console.error("Failed to make request:", error.message);
        res.render("index.ejs", {
          error: error.message,
        });
      }
})