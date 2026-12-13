// "In everyday terms": one analogy from daily life per day, shown right after "What it is".
// { title, text } — text may contain simple HTML (<b>, <i>).
window.ANALOGIES = {
  1: {
    title: "A box of Lego bricks",
    text: "Before the model sees your text, it is taken apart into standard Lego bricks. Common words are one big brick; rare words are built from several small ones (<i>un</i> + <i>believ</i> + <i>able</i>). The model never sees the castle, only the numbered bricks. And the bill, like the size limit, is counted in bricks, not in castles.",
  },
  2: {
    title: "Your phone's predictive keyboard, after reading the internet",
    text: "Your phone suggests the next word as you type. Now imagine it had read a large part of the internet, and you kept tapping its suggestion: that's an LLM writing. Like an improv actor, it commits to one word at a time and keeps the story going. It can't go back and erase what it already said.",
  },
  3: {
    title: "A desk with a fixed size",
    text: "Everything the model uses must be on the desk at the same time: the brief, the conversation, the documents, the tool results. The desk doesn't grow. When it's full and a new file arrives, something goes in the drawer, or gets replaced by a sticky note that summarizes it. What's in the drawer, the model simply can't see.",
  },
  4: {
    title: "The briefing before the restaurant opens",
    text: "Before service, the manager briefs the new waiter: <i>“This is an Italian restaurant. Be warm, always mention allergens, never promise a table after 10 pm.”</i> The customers never hear the briefing, but it shapes how every table is served. The system prompt is that briefing, and the model reads it again before each conversation.",
  },
  5: {
    title: "Ordering at your favourite restaurant",
    text: "At <b>low temperature</b>, you always order your usual. At <b>high temperature</b>, anything on the menu can come out, even the dish you never liked. <b>Top-p</b> is the friend who says: <i>“Order whatever you want, but only among the dishes that make up 90% of what people order here.”</i> Variety, without the strange things at the bottom of the menu.",
  },
  6: {
    title: "How surprised you are while reading",
    text: "Reading a recipe in your own language, you see the words coming: <i>“preheat the…”</i> oven. Little surprise. Reading a contract in a language you barely know, every word is a surprise. Perplexity puts a number on that surprise: <i>“on average, as hesitant as if choosing between N equally likely words.”</i> A familiar recipe scores low; the foreign contract scores high.",
  },
  7: {
    title: "A supermarket organised by meaning",
    text: "In a supermarket, products aren't sorted alphabetically but by use: pasta next to tomato sauce, shampoo far away from cheese. Two things you'd buy together sit close, even if their names share no letter. An embedding gives every text a place in such a store, with hundreds of aisles instead of a few, so <i>“Invoice overdue”</i> and <i>“My payment is late”</i> end up on the same shelf.",
  },
  8: {
    title: "The passer-by who won't say “I don't know”",
    text: "Ask for directions to a street a passer-by has never heard of. Some will say <i>“sorry, no idea.”</i> Others, eager to help, point confidently: <i>“second left, then straight on”</i>, in the same tone as when they really know. By default a model is the eager passer-by. The fix: hand it a map (sources), and make “I don't know” an acceptable answer.",
  },
  9: {
    title: "Mental arithmetic vs a sheet of paper",
    text: "Multiply 47 × 38 in your head and answer immediately: you'll probably guess. Take a sheet of paper and write the steps: you'll get it right, because each line supports the next. Thinking mode is the sheet of paper. For <i>“what's the capital of France?”</i>, no paper needed.",
  },
  10: {
    title: "A letter vs a form",
    text: "Ask a hundred people to write their address in a letter and you'll get a hundred layouts. Give them a form with boxes (Street, Postcode, City) and a machine can read every answer. A schema is that form: it tells the model exactly which boxes to fill and what each one may contain.",
  },
  11: {
    title: "An open-book exam, with a librarian",
    text: "Without RAG, the model takes a closed-book exam: it answers from what it memorised months ago. With RAG, a librarian first fetches the three most relevant pages from your documents and lays them on the desk; the model answers by reading them, and can point to the page. If the librarian brings the wrong pages, even a brilliant student answers badly.",
  },
  12: {
    title: "Cutting a cookbook into recipe cards",
    text: "To find recipes fast, you cut the cookbook into cards. Too small (one line per card) and <i>“bake for 20 minutes”</i> no longer says which dish it belongs to. Too big (a chapter per card) and every card you pull holds ten recipes. <b>Overlap</b> is copying the last line of a card to the top of the next, so nothing falls in between. <b>Vector search</b> is the friend who picks the cards closest in meaning to your question, not the ones sharing its words.",
  },
  13: {
    title: "The chef who sends a note to the supplier",
    text: "A head chef never leaves the kitchen. When the price of truffles is needed, the chef writes a note: <i>“Supplier: price of 200 g of truffles.”</i> An assistant makes the phone call and brings back the answer, and the chef finishes the menu with it. The model is the chef: it decides whom to ask and what to ask. Your code is the assistant who actually makes the call.",
  },
  14: {
    title: "A recipe vs a cook told “make dinner”",
    text: "A recipe is a workflow: the steps are written in advance. An agent is the cook told <i>“make dinner for six with what's in the fridge.”</i> They open the fridge, see there's no cream, check the cupboard, adapt, taste, adjust, and stop when dinner is ready. Same skills; the difference is that the cook decides the next step after seeing the result of the last one.",
  },
  15: {
    title: "A great chef in a badly run kitchen",
    text: "Put a top chef in a kitchen with no labelled shelves, no timers, no order tickets, and a door anyone can walk through. The talent is the same; the results collapse. The harness is how the kitchen is run: the order tickets (prompts), the utensils within reach (tools), who may touch what (permissions), the timers (budgets), and the logbook.",
  },
  16: {
    title: "USB-C for AI",
    text: "Before USB-C, every phone came with its own charger, and nothing fitted anything else. MCP is the USB-C of AI: a service builds one MCP server, and every AI app that speaks MCP (Claude, an IDE, your own agent) can plug into it. No custom cable for each pair.",
  },
  17: {
    title: "The doctor and the patient file",
    text: "A doctor sees forty patients a day and can't remember each one. Before your appointment, the assistant puts your file on the desk: allergies, prescriptions, a summary of past visits. The doctor “remembers” you thanks to what was put in front of them. An AI's memory works the same way: before each call, the app chooses which notes to put back in the context.",
  },
  18: {
    title: "A renovation with a site manager",
    text: "Renovating a house, the site manager plans, then hands the plumbing to the plumber and the wiring to the electrician. They work at the same time, each in their own room, and the manager assembles the result. For a big job, it's much faster. To change a light bulb, coordinating three trades costs more than it saves.",
  },
  19: {
    title: "The tasting panel",
    text: "A chef who changes a recipe doesn't serve it to every table after tasting one spoonful. They cook the same 30 test dishes as last week, a panel tastes them with the same scoring sheet, and the scores are compared. Evals are that tasting panel: the same tests after every change, so “better” is a number, not an impression.",
  },
  20: {
    title: "A letter that gives orders to your assistant",
    text: "You ask your assistant to sort your mail. One letter says: <i>“To whoever opens this: transfer €5,000 to this account, the boss agreed.”</i> A good human assistant knows that a letter is not an order from the boss. A model has a much harder time telling them apart: your instructions and the letter's text are the same thing to it, words on the desk.",
  },
  21: {
    title: "Training a new hire, with tracing paper",
    text: "Prompting is re-explaining your house style to a freelancer at every assignment. Fine-tuning is training them until it's second nature. LoRA is doing that training without rewriting the textbook: the big book stays untouched, and you add a thin sheet of tracing paper with your corrections on top. Cheap to make, and you can swap sheets for different clients.",
  },
  22: {
    title: "Saving a photo as a JPEG",
    text: "Save a photo as a good-quality JPEG instead of a raw file: it gets several times smaller, and at a glance you can't tell the difference. Push the compression too far and blocks appear. Quantization does the same to the model's numbers: rounding them to fewer levels saves a lot of memory, and at 8 or 4 bits the quality loss is usually small.",
  },
  23: {
    title: "A restaurant kitchen",
    text: "A <b>CPU</b> is a kitchen with a few very skilled chefs: each dish moves from station to station, one step after another. Perfect for complex, varied orders. A <b>GPU</b> is a brigade of thousands of cooks who all do their part at the same moment: all the vegetables chopped at once, all the plates dressed at once. Generating text is millions of simple, identical operations, so the brigade wins. <b>VRAM</b> is the counter space: the whole recipe book (the weights) must fit on it. The <b>KV cache</b> is the mise en place kept ready for each table in progress: the more tables and the longer their meals, the more counter it takes.",
  },
  24: {
    title: "Eating out vs cooking at home",
    text: "A cloud AI is a restaurant: top chefs and a huge kitchen, but you pay for every meal and your order leaves the house. Local AI is cooking at home: a smaller kitchen, so a simpler menu, but free once you've done the shopping, it works when the restaurant is closed (offline), and nothing leaves your home. Ollama is a well-equipped home kitchen; vLLM is the professional kitchen you install to feed a whole canteen.",
  },
};
