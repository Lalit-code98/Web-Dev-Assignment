## Practical 4

Name: Lalit Choudhary |
Course: B.Tech CSE | 

### Viva Questions

#### 1. What is the difference between margin and padding?

Margin is the space outside the border of an element.
Padding is the space between the content and its border.

#### 2. What does background-size: cover do?

It adjusts the background image to cover the entire
container without changing its original aspect ratio.
Some parts of the image may get cropped.

#### 3. Why is border-box easier to work with than content-box?

In border-box, the specified width and height include
the content, padding and border. This makes it easier
to control the total size of an element.

### Margin Collapsing

Both paragraphs have a top and bottom margin of 30px.
The expected gap between them is 30px instead of 60px
because adjacent vertical margins collapse.

Actual gap measured in DevTools: 30px

### Box Model Observation
-Padding:24px
-border:2px
-Bottom margin: 20px


## Practical 5: Flexbox

### Resize Test
- **3 to 2 columns:** around 860px wide
- **2 to 1 column:** around 580px wide
- **Why no media query was needed:** Using `flex-wrap: wrap` with `flex: 1 1 260px` tells the browser to fit as many 260px-wide cards as possible in one row and automatically wrap the rest to the next line.

### Viva Questions
1. **Difference between `justify-content` and `align-items`:** `justify-content` aligns items along the main axis (horizontal in a row), while `align-items` aligns items along the cross axis (vertical in a row).
2. **What does `flex: 1 1 260px` mean?** `1` = can grow to fill extra space, `1` = can shrink if needed, `260px` = starting/ideal width (`flex-basis`).
3. **When to choose Flexbox over Grid:** Use Flexbox for 1-dimensional layouts (a single row or column, like a navbar or button group). Use Grid for 2-dimensional layouts (rows and columns together, like a dashboard).


## Practical 6: CSS Grid

### Gallery Explanation
- **Widening the window:** `repeat(auto-fit, minmax(220px, 1fr))` automatically adds more columns whenever another 220px column fits, and stretches them equally to fill leftover space.
- **Fill gaps (`grid-auto-flow: dense`):** Tells CSS Grid to move smaller items backward into empty holes left by larger 2-column or 2-row images.

### Viva Questions
1. **When to use Grid rather than Flexbox:** Use Grid for 2D layouts (rows and columns together, like a dashboard or gallery). Use Flexbox for 1D layouts (a single row or column, like a navbar).
2. **What does `1fr` mean vs `100%`:** `1fr` takes 1 fraction of the *remaining free space* after fixed sizes and gaps are subtracted. `100%` takes the full container width and can cause overflow when combined with gaps or other columns.
3. **Difference between `auto-fit` and fixed columns:** Fixed columns (e.g., `repeat(4, 1fr)`) always stay 4 columns even on small screens. `auto-fit` changes the number of columns automatically based on screen width without media queries.


## Practical 7: Transitions, Animations & Media Queries

### Why animate `transform` and `opacity`?
`transform` and `opacity` are handled directly by the GPU (compositor layer), so they run smoothly at 60fps. Animating `top`, `left`, or `margin` forces the browser to recalculate the entire page layout on every frame, causing lag.

### Breakpoint Evidence
- **360px (Phone):** Navbar links wrap onto a second centred row and feature cards stack in 1 column.
- **768px (Tablet):** Navbar links sit in one row with the logo, hero heading grows larger, and cards form 2 columns.
- **1280px (Desktop):** The card area is capped at 1100px wide, centred, and displays 3 columns.

### Viva Questions
1. **Difference between a transition and an animation:** A transition smoothly changes a property from state A to state B when triggered (like `:hover`). An animation uses `@keyframes`, can have multiple steps, can run automatically on page load, and can loop forever.
2. **Why write mobile-first CSS?** Small screens get the simplest layout by default with less code to override, and larger screens progressively add columns and spacing using `min-width` queries.
3. **Why respect `prefers-reduced-motion`?** Some users experience motion sickness, dizziness, or distraction from moving elements, so turning off animations makes the site accessible and comfortable for them.


## Practical 8: JavaScript DOM (To-Do & Sticky Notes)

### Security Check (XSS)
- Typing `<img src=x onerror=alert(1)>` into an app that uses `innerHTML` executes the JavaScript and pops up an alert (Cross-Site Scripting / XSS).
- **Fix:** Creating elements with `document.createElement()` and setting user text with `.textContent` treats the input as plain text, not HTML.

### Viva Questions
1. **What is event delegation and why do you need it here?**
   Event delegation attaches one event listener to a parent (`<ul>`) instead of every child (`<li>`). It is needed because tasks are added and removed dynamically, so one listener handles all current and future tasks.
2. **Why keep task data in an array instead of reading it from the page?**
   Keeping data in an array ("single source of truth") makes filtering, counting, and updating much easier and less bug-prone than scraping text and checkboxes out of the DOM.
3. **Why is putting user text into `innerHTML` dangerous?**
   The browser parses `innerHTML` as HTML and runs any embedded `<script>` or event handlers (like `onerror`), allowing attackers to run malicious code (XSS).


## Practical 9 (Quiz, Leaderboard & Emoji Picker)

### What goes wrong if you forget to stop the old timer (`clearInterval`)?
If you start a new `setInterval` without clearing the old one, two timers run at the same time. On screen, the countdown drops by 2 seconds every second, the progress bar shrinks twice as fast, and the question times out early.

### Viva Questions
1. **What can go wrong if two timers are running at once?**
   Both timers subtract from `timeLeft` simultaneously, making the countdown run twice as fast and causing the quiz to skip questions or end early.

2. **How does your program know which screen to show?**
   A `showScreen()` function hides all three screens (`start-screen`, `quiz-screen`, `result-screen`) by adding the `.hidden` class (`display: none`), and then removes `.hidden` only from the screen that should be visible.

3. **Why do we use one click listener on the options container instead of one on each button?**
   New option buttons are created for every question. Putting one listener on the parent `#options-box` (event delegation) handles clicks for all buttons automatically without having to attach and remove listeners every time the question changes.


## Practical 10 (REST APIs: Pokémon & Weather)

### JSON Fields Used
- **PokéAPI:** `name`, `id`, `types[].type.name`, `sprites.other["official-artwork"].front_default`, `stats[].base_stat`, `stats[].stat.name`.
- **Open-Meteo:** `current.temperature_2m`, `current.wind_speed_10m`, `current.weather_code`, `daily.time`, `daily.temperature_2m_max`, `daily.temperature_2m_min`.

### Timing Evidence (`Promise.all` vs One-by-One)
- Fetching 12 Pokémon **one at a time** in a loop waits for each request to finish before starting the next (~1.5s–2.5s total).
- Fetching all 12 **at the same time** with `Promise.all()` sends all 12 requests in parallel, finishing in roughly the time of a single request (~200ms–400ms).

### Viva Questions
1. **What does `await` do, and why must the function be marked `async`?**
   `await` pauses the function until a Promise (like `fetch()`) finishes and gives back the result. JavaScript only allows `await` inside functions marked `async` so the rest of the page doesn't freeze while waiting.
2. **Why do you need to check `response.ok`?**
   `fetch()` only throws an error on network failures (like no internet). If the server returns a `404 Not Found` or `500` error, `fetch()` still resolves—so checking `response.ok` catches HTTP errors before trying to parse JSON.
3. **What is the Network tab showing you?**
   It shows every HTTP request the page makes, including the URL, HTTP status code (e.g., 200 or 404), response size, load time, and the raw JSON data returned by the API.


## Practical 11 (localStorage)

### Two-Tab Sync (`storage` event)
The tab that made the change does not receive the `storage` event because it already knows about its own change; the browser fires the event only on *other* open tabs of the same site so they can sync up.

### Discussion Table
| Question | Your answer |
| --- | --- |
| About how much can one site store? | Around 5 MB per origin. |
| What type of data can be stored directly? | Only strings (numbers and objects get converted to strings). |
| How long does the data last? | Forever, until the user or code clears it. |
| Is it synchronous or asynchronous, and why does that matter? | Synchronous — large reads/writes can briefly block the main thread and freeze the UI. |
| Is it safe for passwords or login tokens? Why or why not? | No — any JavaScript on the page (including XSS scripts) can read `localStorage`. |
| How is `sessionStorage` different? | `sessionStorage` is cleared automatically when the browser tab is closed. |

### Viva Questions
1. **Why do you need `JSON.stringify` before saving an array?**
   `localStorage` only stores strings. Without `JSON.stringify`, an array or object turns into `[object Object]` and loses its structure.
2. **Why is `try/catch` around `JSON.parse` important?**
   If saved data is corrupted or edited manually into invalid JSON, `JSON.parse` throws an error and crashes the app. `try/catch` lets the app safely fall back to an empty array.
3. **Why is `localStorage` not suitable for a login token?**
   Any script running on the page can access `localStorage`, so an XSS attack could steal the token. Sensitive tokens belong in `HttpOnly` cookies.
