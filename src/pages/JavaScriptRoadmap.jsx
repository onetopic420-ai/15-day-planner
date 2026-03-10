import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import {
  ChevronDownIcon,
  ChevronUpIcon,
  CheckCircleIcon,
  CalendarIcon,
  XMarkIcon,
  InformationCircleIcon,
} from "@heroicons/react/24/outline";
import { CheckCircleIcon as CheckCircleSolid } from "@heroicons/react/24/solid";

// ---------- Helper to generate detailed project descriptions ----------
const getProjectDescription = (projectName) => {
  const descriptions = {
    // Day 1 (existing)
    "Age calculator (input birth year → age)":
      "Enter your birth year and instantly see your current age. Great practice for handling user input and basic arithmetic.",
    "Temperature converter (Celsius ↔ Fahrenheit)":
      "Convert temperatures between Celsius and Fahrenheit. Learn to use formulas and handle floating-point numbers.",
    "Simple interest calculator":
      "Calculate simple interest given principal, rate, and time. Good for understanding formula implementation.",
    "Greeting generator (Hello, [name]!)":
      "Enter a name and get a personalized greeting. Perfect for string concatenation and template literals.",
    "Random number generator between 1 and 100":
      "Generate a random number in the range 1–100. Learn to use Math.random() and Math.floor().",
    "Basic calculator with +, -, *, /":
      "Perform basic arithmetic operations. Build a simple UI with buttons for each operation.",
    "String reverser": "Reverse any text you type. Practice string manipulation and loops.",
    "Character counter": "Count the number of characters in a string, including or excluding spaces.",
    "Currency converter (fixed rate)":
      "Convert between two currencies using a fixed exchange rate. Good for practicing multiplication and formatting.",
    "Simple voting eligibility checker":
      "Check if a person is eligible to vote based on age (e.g., 18+). Simple conditional logic.",
    // New Day 1 projects
    "Seconds to time converter (input seconds → hours:minutes:seconds)":
      "Convert a large number of seconds into hours, minutes, and seconds. Practice division, modulus, and string formatting.",
    "Simple shopping list total (with item prices)":
      "Build a shopping list where you enter item names and prices, then calculate the total. Use variables and basic arithmetic.",
    "Age in dog years (human years → dog years)":
      "Convert human age to dog years (first two years = 10.5 each, after that = 4 each). Fun with conditionals and arithmetic.",

    // Day 2 (existing)
    "Even/Odd checker": "Determine if a number is even or odd using the modulus operator.",
    "Leap year detector": "Check if a given year is a leap year according to the Gregorian calendar rules.",
    "Max of three numbers": "Find the largest among three numbers using comparison operators.",
    "Simple calculator with operator input":
      "Perform calculations based on operator input (+, -, *, /). Practice using switch or if‑else.",
    "Discount calculator (if price > 100 → 10% off)":
      "Apply a discount if the price exceeds 100. Good for conditional logic.",
    "Grade calculator (marks → letter grade)":
      "Convert numerical marks to letter grades (A, B, C, etc.) using if‑else or switch.",
    "BMI calculator": "Calculate Body Mass Index from weight and height, then categorize the result.",
    "Triangle type (equilateral, isosceles, scalene)":
      "Determine the type of triangle given its three sides.",
    "Days in month (using switch)": "Return the number of days in a given month (ignore leap year for simplicity).",
    "Rock‑Paper‑Scissors game logic": "Implement the logic for a Rock‑Paper‑Scissors game against the computer.",
    // New Day 2 projects
    "Determine if a number is divisible by both 3 and 5":
      "Check if a given number is divisible by 3 and 5 simultaneously. Use modulus and logical operators.",
    "Check if a character is a vowel or consonant":
      "Given a letter, determine if it's a vowel (a, e, i, o, u) or a consonant. Practice with logical OR and conditionals.",
    "Simple lottery number generator (random numbers with conditions)":
      "Generate 6 unique random numbers between 1 and 49 (like a lottery). Combine loops, conditionals, and random numbers.",

    // Day 3 (existing)
    "FizzBuzz (1 to 100)":
      "Print numbers 1‑100, replacing multiples of 3 with Fizz, 5 with Buzz, and both with FizzBuzz. Classic interview problem.",
    "Multiplication table generator": "Generate a multiplication table for a given number up to 10 or any range.",
    "Sum of numbers from 1 to N": "Calculate the sum of all integers from 1 to N using a loop or formula.",
    "Factorial calculator": "Compute the factorial of a number using recursion or a loop.",
    "Fibonacci sequence up to N": "Generate the Fibonacci sequence up to the Nth term.",
    "Palindrome checker (string)": "Check if a string reads the same forwards and backwards, ignoring case and punctuation.",
    "Count vowels in a string": "Count the number of vowels (a, e, i, o, u) in a string.",
    "Guess the number game": "Guess a randomly generated number with hints (higher/lower).",
    "Simple ATM simulation (withdraw/deposit)": "Simulate basic ATM operations: withdraw, deposit, check balance.",
    "Print a pyramid pattern": "Print a pyramid pattern of stars for a given height using nested loops.",
    // New Day 3 projects
    "Find the largest among N numbers (without using array)":
      "Keep reading numbers until the user enters 0, then output the largest number entered. Practice loops and comparisons.",
    "Print all prime numbers up to N":
      "Given N, print all prime numbers from 2 to N. Use nested loops and primality testing.",
    "Simple calculator with history (store last 5 results)":
      "Extend the basic calculator to store the last 5 results in an array and display them. Combine loops and arrays.",

    // Day 4 (existing)
    "Function to add two numbers": "Create a simple function that returns the sum of two numbers.",
    "Function to check prime number": "Write a function to check if a number is prime.",
    "Function to reverse a string": "Implement a function that reverses a string.",
    "Function to find max in array": "Find the maximum value in an array using a function.",
    "Function to calculate average": "Compute the average of numbers in an array.",
    "Function to generate random password": "Generate a random password of specified length with letters, numbers, and symbols.",
    "Function to validate email (simple regex)": "Validate an email address using a regular expression.",
    "Function to convert minutes to hours:minutes": "Convert minutes into hours and minutes format (e.g., 90 min → 1:30).",
    "Function to calculate GCD": "Calculate the greatest common divisor of two numbers using Euclidean algorithm.",
    "Function to flatten a nested array": "Flatten a nested array into a single-level array (e.g., [1,[2,3]] → [1,2,3]).",
    // New Day 4 projects
    "Function to check if a string is a palindrome (case‑insensitive)":
      "Write a function that returns true if a string is a palindrome, ignoring case and non‑alphanumeric characters.",
    "Function to calculate the nth Fibonacci number (recursive and iterative)":
      "Implement both recursive and iterative versions of Fibonacci. Compare performance and understand recursion.",
    "Function to convert Roman numerals to integers":
      "Convert a Roman numeral string (e.g., 'XIV') into an integer. Practice string traversal and object lookups.",

    // Day 5 (existing)
    "Sum of array elements": "Add all elements of an array using reduce or a loop.",
    "Filter out negative numbers": "Remove all negative numbers from an array using filter.",
    "Convert array of strings to uppercase": "Transform each string in an array to uppercase using map.",
    "Find duplicate values": "Identify duplicate values in an array.",
    "Sort array of numbers (ascending/descending)": "Sort an array of numbers in ascending or descending order using sort.",
    "Remove falsy values from array": "Remove all falsy values (false, null, 0, \"\", undefined, NaN) from an array.",
    "Chunk array into groups": "Split an array into chunks of a specified size.",
    "Array intersection": "Find common elements between two arrays.",
    "Shopping cart (add/remove items)": "Simulate a shopping cart where you can add and remove items, updating total price.",
    "Todo list (using array methods)": "Manage a todo list with add, delete, and complete operations using array methods.",
    // New Day 5 projects
    "Rotate array left by k positions":
      "Given an array and a number k, rotate the array to the left by k steps. Practice array manipulation and modulo.",
    "Find the second largest element in array":
      "Without sorting, find the second largest number in an array. Use a single pass with comparisons.",
    "Merge two sorted arrays into one sorted array":
      "Combine two already sorted arrays into a single sorted array efficiently (like the merge step in merge sort).",

    // Day 6 (existing)
    "Create a person object with name, age, greet method": "Define an object representing a person with properties and a method that returns a greeting.",
    "Object to represent a book (title, author, year)": "Create an object that stores book information and a method to display it.",
    "Library catalog (array of book objects)": "Maintain a catalog of books using an array of objects, with functions to add, remove, and search.",
    "Update object property dynamically": "Change an object’s property value dynamically using bracket notation.",
    "Clone an object (shallow vs deep)": "Demonstrate shallow and deep cloning of objects using spread, Object.assign, and JSON methods.",
    "Count number of properties": "Count how many properties an object has using Object.keys().",
    "Convert object to query string": "Turn an object into a URL query string (e.g., ?key=value&foo=bar).",
    "Nested object access (safe navigation)": "Safely access deeply nested object properties using optional chaining (?.) and nullish coalescing.",
    "Simple inventory management": "Manage inventory items with quantities, including add/remove and low stock alerts.",
    "Student grade tracker (object per student)": "Track grades for multiple students using objects, with average calculation.",
    // New Day 6 projects
    "Create a car object with methods to start, stop, accelerate":
      "Model a car with properties like speed, fuel, and methods to start engine, stop, accelerate, and brake. Real‑life simulation.",
    "Simple phonebook (add, search, delete contacts using objects)":
      "Build a phonebook where each contact is an object with name, phone, email. Implement add, search by name, and delete.",
    "Shopping cart with quantity and price (object per item)":
      "Enhance the shopping cart: each item is an object with name, price, quantity. Calculate total and apply discounts.",

    // Day 7 (existing)
    "Change text of a paragraph on button click": "Update paragraph text when a button is clicked – basic DOM manipulation.",
    "Toggle dark/light mode": "Switch between dark and light themes by changing CSS classes.",
    "Simple form validation (show errors)": "Validate form fields (e.g., email, password) and display error messages.",
    "Dynamic list (add/remove items)": "Add or remove items from a list dynamically with JavaScript.",
    "Image slider (next/prev buttons)": "Create an image carousel with next/previous controls.",
    "Accordion (collapsible sections)": "Implement collapsible sections that expand/collapse on click.",
    "Modal window (open/close)": "Show a modal popup with open/close functionality, including overlay click to close.",
    "Character counter for textarea": "Count characters typed in a textarea and show remaining characters (e.g., for a tweet).",
    "Progress bar that fills as you scroll": "Show a progress bar that fills based on scroll position on the page.",
    "Drag & drop simple element": "Make an element draggable within the page using mouse events.",
    // New Day 7 projects
    "To‑do list with categories and filter":
      "Extend the todo list: each item has a category (work, personal). Add filter buttons to show only selected category.",
    "Simple calculator with memory (M+, M-, MR, MC)":
      "Build a calculator with memory functions (store, recall, clear). Use JavaScript to manage memory state.",
    "Color picker (change background color using range inputs)":
      "Create three sliders for red, green, blue that update the background color of the page in real time.",

    // Day 8 (existing)
    "Rewrite old code using template literals": "Refactor traditional string concatenation to template literals for cleaner code.",
    "Swap variables using destructuring": "Swap two variable values using array destructuring (e.g., [a, b] = [b, a]).",
    "Merge two arrays using spread": "Combine two arrays using the spread operator.",
    "Create a module that exports utility functions": "Write a JavaScript module and import its functions into another file.",
    "Simple promise example (setTimeout)": "Create a promise that resolves after a timeout, and use .then() to handle it.",
    "Fetch data using promises (simulated)": "Simulate fetching data with a promise that resolves after a delay.",
    "Async/await version of the above": "Rewrite the promise example using async/await syntax.",
    "Use optional chaining to access nested props": "Safely access nested properties using ?. operator to avoid errors.",
    "Default parameters in functions": "Define functions with default parameter values.",
    "Tagged template example": "Use tagged template literals to process strings (e.g., for escaping HTML).",
    // New Day 8 projects
    "Use template literals to generate HTML dynamically":
      "Build a function that takes data (e.g., a user object) and returns an HTML string using template literals. Combine with DOM.",
    "Use spread to combine objects (merge config objects)":
      "Write a function that merges a default configuration object with a user‑provided one using spread syntax.",
    "Create a promise that resolves after random time and returns a value":
      "Implement a function that returns a promise which resolves after a random delay (1‑5 seconds) with a random number.",

    // Day 9 (existing)
    "Simulate a delay with setTimeout (callback)": "Use setTimeout with a callback to simulate a delay (e.g., show a message after 2 seconds).",
    "Convert callback to promise": "Wrap a callback-based function (like setTimeout) to return a promise.",
    "Fetch data from a public API (JSONPlaceholder)": "Make a fetch request to JSONPlaceholder and display the data (e.g., posts, users).",
    "Display loading spinner while fetching": "Show a spinner while waiting for API response, then hide it when data arrives.",
    "Handle fetch errors gracefully": "Catch and display errors from a fetch request using .catch() or try/catch.",
    "Chain multiple API calls (first user, then posts)": "Make sequential API calls using promise chaining (e.g., get user, then their posts).",
    "Async/await with Promise.all": "Fetch multiple resources in parallel with Promise.all and async/await.",
    "Build a simple currency converter (using API)": "Convert currencies using an exchange rate API (e.g., exchangerate-api.com).",
    "Create a countdown timer with async/await": "Implement a countdown timer using async/await and a delay function.",
    "Implement a debounce function": "Create a debounce function to limit how often a callback is called (e.g., for search input).",
    // New Day 9 projects
    "Fetch and display random user data (randomuser.me API)":
      "Fetch random user data from randomuser.me and display name, email, and profile picture. Practice API integration.",
    "Implement a simple image loader with async/await (load images one by one)":
      "Given an array of image URLs, load each image asynchronously and display them one after another (or in parallel).",
    "Build a simple news headline ticker using setInterval and API":
      "Fetch top headlines from a news API and rotate them every few seconds in a ticker. Combine setInterval and fetch.",

    // Day 10 (existing)
    "Click counter with event listener": "Count button clicks using an event listener and display the count.",
    "Dropdown menu that closes when clicking outside": "Create a dropdown that closes when you click outside of it.",
    "Todo list with localStorage persistence": "Save and load a todo list from localStorage so it persists after page refresh.",
    "Drag and drop list (reorder items)": "Allow reordering of list items via drag & drop (HTML5 drag and drop or mouse events).",
    "Infinite scroll (load more on scroll)": "Load additional content when scrolling to the bottom of the page.",
    "Keyboard shortcuts (e.g., Ctrl+S to save)": "Trigger an action when a specific key combination is pressed.",
    "Form with real‑time validation": "Validate form fields as the user types, showing success/error messages.",
    "Paint app (draw on canvas with mouse)": "A simple drawing app using the canvas element and mouse events.",
    "Stopwatch with start/pause/reset": "Create a stopwatch with start, pause, and reset buttons using setInterval.",
    "Simple game (catch falling objects)": "A basic game where you catch falling objects using canvas and requestAnimationFrame.",
    // New Day 10 projects
    "Drag and drop to upload area (highlight on drag over)":
      "Create a drag‑and‑drop zone that highlights when files are dragged over and shows the file name after drop.",
    "Swipe detection on mobile (touch events)":
      "Detect left/right swipes on a mobile device using touchstart and touchend events. Trigger different actions.",
    "Double‑click to edit text (like inline edit)":
      "Make a piece of text editable when double‑clicked: replace it with an input field, then save on blur or Enter.",

    // Day 11: Algorithms & Data Structures (New)
    "Implement a Stack (with push, pop, peek, isEmpty)":
      "Create a stack data structure from scratch using arrays or objects. Implement core methods: push (add to top), pop (remove from top), peek (view top), and isEmpty.",
    "Implement a Queue (with enqueue, dequeue, front)":
      "Build a queue using arrays. Implement enqueue (add to rear), dequeue (remove from front), and front (view front element).",
    "Implement a Singly Linked List (insert, delete, search)":
      "Create a singly linked list with nodes. Implement insert at beginning/end, delete by value, and search for an element.",
    "Implement Binary Search Tree (insert, search, delete, traversal)":
      "Build a BST with methods to insert, search, and delete nodes. Also implement in-order, pre-order, and post-order traversal.",
    "Implement Graph using adjacency list (BFS, DFS)":
      "Represent a graph using adjacency list. Write functions to add edges and perform breadth-first search (BFS) and depth-first search (DFS).",
    "Implement Hash Table (with collision handling)":
      "Create a hash table with separate chaining or linear probing. Implement put, get, and remove methods.",
    "Bubble Sort implementation":
      "Write the bubble sort algorithm to sort an array. Understand its O(n²) time complexity.",
    "Quick Sort implementation":
      "Implement quick sort using recursion. Choose a pivot and partition the array.",
    "Merge Sort implementation":
      "Write merge sort algorithm with divide-and-conquer approach. Implement merge function.",
    "Binary Search algorithm (recursive & iterative)":
      "Implement binary search on a sorted array both recursively and iteratively.",
    "Recursive Fibonacci (with memoization)":
      "Write a recursive function to compute Fibonacci numbers. Optimize it with memoization to avoid exponential time.",
    "Backtracking: N-Queens problem solver":
      "Solve the N-Queens problem using backtracking. Place N queens on an N×N chessboard so they don't attack each other.",
    "Greedy: Coin change problem":
      "Given coin denominations and an amount, find the minimum number of coins using a greedy approach (for canonical coin systems).",
    "Dijkstra's shortest path algorithm":
      "Implement Dijkstra's algorithm to find the shortest path from a source node to all other nodes in a weighted graph.",
  };
  return (
    descriptions[projectName] ||
    "A small practice project to reinforce today's concepts. Build it to solidify your understanding."
  );
};

// ---------- Helper to generate requirements/tags for each project ----------
const getProjectRequirements = (projectName) => {
  const requirements = [];
  const lowerName = projectName.toLowerCase();

  if (lowerName.includes("api")) requirements.push("API");
  if (lowerName.includes("fetch")) requirements.push("fetch");
  if (lowerName.includes("async") || lowerName.includes("await")) requirements.push("async/await");
  if (lowerName.includes("promise")) requirements.push("promises");
  if (lowerName.includes("callback")) requirements.push("callbacks");
  if (lowerName.includes("function")) requirements.push("functions");
  if (lowerName.includes("arrow")) requirements.push("arrow functions");
  if (lowerName.includes("array")) requirements.push("arrays");
  if (lowerName.includes("object")) requirements.push("objects");
  if (lowerName.includes("dom") || lowerName.includes("document") || lowerName.includes("element"))
    requirements.push("DOM");
  if (lowerName.includes("event")) requirements.push("events");
  if (lowerName.includes("form")) requirements.push("forms");
  if (lowerName.includes("validation")) requirements.push("validation");
  if (lowerName.includes("calculator") || lowerName.includes("arithmetic")) requirements.push("arithmetic");
  if (lowerName.includes("converter") || lowerName.includes("convert")) requirements.push("conversion");
  if (lowerName.includes("generator")) requirements.push("generator");
  if (lowerName.includes("counter")) requirements.push("counter");
  if (lowerName.includes("timer") || lowerName.includes("stopwatch")) requirements.push("timers");
  if (lowerName.includes("game")) requirements.push("game logic");
  if (lowerName.includes("drag") && lowerName.includes("drop")) requirements.push("drag & drop");
  if (lowerName.includes("canvas") || lowerName.includes("paint")) requirements.push("canvas");
  if (lowerName.includes("localstorage") || lowerName.includes("storage")) requirements.push("localStorage");
  if (lowerName.includes("debounce")) requirements.push("debounce");
  if (lowerName.includes("slider") || lowerName.includes("carousel")) requirements.push("image slider");
  if (lowerName.includes("accordion")) requirements.push("accordion");
  if (lowerName.includes("modal")) requirements.push("modal");
  if (lowerName.includes("progress")) requirements.push("progress bar");
  if (lowerName.includes("scroll")) requirements.push("scroll events");
  if (lowerName.includes("keyboard") || lowerName.includes("shortcut")) requirements.push("keyboard events");
  if (lowerName.includes("dropdown")) requirements.push("dropdown");
  if (lowerName.includes("infinite")) requirements.push("infinite scroll");
  if (lowerName.includes("shopping") || lowerName.includes("cart")) requirements.push("array methods");
  if (lowerName.includes("todo")) requirements.push("array methods", "localStorage");
  if (lowerName.includes("library") || lowerName.includes("catalog")) requirements.push("objects", "arrays");
  if (lowerName.includes("grade") || lowerName.includes("tracker")) requirements.push("objects", "arrays");
  if (lowerName.includes("atm")) requirements.push("conditionals", "loops");
  if (lowerName.includes("rock") && lowerName.includes("paper")) requirements.push("conditionals", "random");
  if (lowerName.includes("fizzbuzz")) requirements.push("loops", "conditionals");
  if (lowerName.includes("fibonacci")) requirements.push("loops", "recursion");
  if (lowerName.includes("palindrome")) requirements.push("strings", "loops");
  if (lowerName.includes("vowel")) requirements.push("strings", "loops");
  if (lowerName.includes("prime")) requirements.push("loops", "conditionals");
  if (lowerName.includes("factorial")) requirements.push("loops", "recursion");
  if (lowerName.includes("gcd")) requirements.push("loops", "recursion");
  if (lowerName.includes("flatten")) requirements.push("recursion", "arrays");
  if (lowerName.includes("password")) requirements.push("strings", "random");
  if (lowerName.includes("email")) requirements.push("strings", "regex");
  if (lowerName.includes("max") || lowerName.includes("min")) requirements.push("comparisons");
  if (lowerName.includes("average") || lowerName.includes("mean")) requirements.push("arrays", "arithmetic");
  if (lowerName.includes("duplicate")) requirements.push("arrays", "loops");
  if (lowerName.includes("sort")) requirements.push("arrays", "sorting");
  if (lowerName.includes("chunk")) requirements.push("arrays", "loops");
  if (lowerName.includes("intersection")) requirements.push("arrays", "loops");
  if (lowerName.includes("clone") || lowerName.includes("copy")) requirements.push("objects", "spread");
  if (lowerName.includes("query string")) requirements.push("objects", "strings");
  if (lowerName.includes("nested") && lowerName.includes("access"))
    requirements.push("objects", "optional chaining");
  if (lowerName.includes("inventory")) requirements.push("objects", "arrays");
  if (lowerName.includes("module")) requirements.push("ES6 modules");
  if (lowerName.includes("destructuring")) requirements.push("destructuring");
  if (lowerName.includes("spread")) requirements.push("spread operator");
  if (lowerName.includes("template")) requirements.push("template literals");
  if (lowerName.includes("optional chaining")) requirements.push("optional chaining");
  if (lowerName.includes("default parameters")) requirements.push("default parameters");
  if (lowerName.includes("tagged template")) requirements.push("tagged templates");
  if (lowerName.includes("currency converter")) requirements.push("API", "async/await");
  if (lowerName.includes("countdown")) requirements.push("timers", "async/await");

  // Additional tags for Day 11 projects
  if (lowerName.includes("stack") || lowerName.includes("queue") || lowerName.includes("linked list") || lowerName.includes("tree") || lowerName.includes("graph") || lowerName.includes("hash table"))
    requirements.push("data structures");
  if (lowerName.includes("binary search")) requirements.push("searching", "recursion");
  if (lowerName.includes("bubble sort") || lowerName.includes("quick sort") || lowerName.includes("merge sort"))
    requirements.push("sorting", "algorithms");
  if (lowerName.includes("dijkstra")) requirements.push("graph", "shortest path");
  if (lowerName.includes("backtracking") || lowerName.includes("n-queens")) requirements.push("backtracking", "recursion");
  if (lowerName.includes("greedy") || lowerName.includes("coin change")) requirements.push("greedy algorithms");
  if (lowerName.includes("memoization")) requirements.push("dynamic programming", "optimization");
  if (lowerName.includes("bfs") || lowerName.includes("dfs")) requirements.push("graph traversal");

  if (requirements.length === 0) {
    if (
      lowerName.includes("calculator") ||
      lowerName.includes("converter") ||
      lowerName.includes("counter") ||
      lowerName.includes("generator")
    ) {
      requirements.push("basic JS");
    } else {
      requirements.push("JavaScript");
    }
  }

  return [...new Set(requirements)];
};

// ---------- Hints and Solutions Data ----------
const hintsAndSolutions = {
  // Day 1 projects
  "Age calculator (input birth year → age)": {
    hints: [
      "প্রথমে ইউজারের কাছ থেকে birth year ইনপুট নিন।",
      "বর্তমান বছর বের করতে `new Date().getFullYear()` ব্যবহার করুন।",
      "বর্তমান বছর থেকে birth year বিয়োগ করলেই age পাবেন।",
      "নিশ্চিত করুন ইনপুটটি সংখ্যা কিনা (`isNaN` চেক করুন)।"
    ],
    solution: `function calculateAge() {
  const birthYear = prompt("Enter your birth year:");
  if (isNaN(birthYear) || birthYear.trim() === "") {
    alert("Please enter a valid number");
    return;
  }
  const currentYear = new Date().getFullYear();
  const age = currentYear - Number(birthYear);
  alert(\`You are \${age} years old.\`);
}`
  },
  "Temperature converter (Celsius ↔ Fahrenheit)": {
    hints: [
      "সেলসিয়াস → ফারেনহাইট: `(C × 9/5) + 32`",
      "ফারেনহাইট → সেলসিয়াস: `(F - 32) × 5/9`",
      "ইউজারকে জানান কোন কনভার্সন চান।",
      "ফলাফল দশমিকের পর দুই ঘর পর্যন্ত দেখাতে পারেন (`.toFixed(2)`)।"
    ],
    solution: `function convertTemp() {
  const type = prompt("Convert to (C)elsius or (F)ahrenheit? Enter C or F:");
  const value = parseFloat(prompt("Enter temperature:"));
  if (isNaN(value)) {
    alert("Invalid input");
    return;
  }
  if (type.toUpperCase() === "C") {
    const celsius = (value - 32) * 5/9;
    alert(\`\${value}°F = \${celsius.toFixed(2)}°C\`);
  } else if (type.toUpperCase() === "F") {
    const fahrenheit = (value * 9/5) + 32;
    alert(\`\${value}°C = \${fahrenheit.toFixed(2)}°F\`);
  } else {
    alert("Invalid choice");
  }
}`
  },
  // Day 2 projects
  "Even/Odd checker": {
    hints: [
      "সংখ্যাকে ২ দিয়ে ভাগ করে ভাগশেষ বের করুন (`%` অপারেটর)।",
      "ভাগশেষ ০ হলে জোড়, অন্যথায় বিজোড়।"
    ],
    solution: `function checkEvenOdd(num) {
  if (num % 2 === 0) return "Even";
  else return "Odd";
}`
  },
  // Day 3 projects
  "FizzBuzz (1 to 100)": {
    hints: [
      '১ থেকে ১০০ পর্যন্ত একটি লুপ চালান।',
      'প্রতিটি সংখ্যার জন্য চেক করুন: ৩ ও ৫ দিয়ে বিভাজ্য? তাহলে "FizzBuzz" প্রিন্ট।',
      'শুধু ৩ দিয়ে বিভাজ্য? "Fizz" প্রিন্ট।',
      'শুধু ৫ দিয়ে বিভাজ্য? "Buzz" প্রিন্ট।',
      'নতুবা সংখ্যাটি প্রিন্ট করুন।'
    ],
    solution: `for (let i = 1; i <= 100; i++) {
  if (i % 15 === 0) console.log("FizzBuzz");
  else if (i % 3 === 0) console.log("Fizz");
  else if (i % 5 === 0) console.log("Buzz");
  else console.log(i);
}`
  },
  // Day 11 projects (example)
  "Implement a Stack (with push, pop, peek, isEmpty)": {
    hints: [
      "একটি ক্লাস তৈরি করুন যেখানে প্রাইভেট অ্যারে `items` থাকবে।",
      "`push`: অ্যারের শেষে এলিমেন্ট যোগ করুন।",
      "`pop`: শেষ এলিমেন্ট সরান এবং রিটার্ন করুন।",
      "`peek`: শেষ এলিমেন্ট রিটার্ন করুন (সরানো ছাড়া)।",
      "`isEmpty`: অ্যারের দৈর্ঘ্য ০ কিনা চেক করুন।"
    ],
    solution: `class Stack {
  constructor() {
    this.items = [];
  }
  push(element) {
    this.items.push(element);
  }
  pop() {
    if (this.isEmpty()) return "Underflow";
    return this.items.pop();
  }
  peek() {
    if (this.isEmpty()) return "No elements";
    return this.items[this.items.length - 1];
  }
  isEmpty() {
    return this.items.length === 0;
  }
}`
  },
  // ... অন্যান্য প্রোজেক্টের জন্য এভাবে এন্ট্রি যোগ করুন
};

// ডিফল্ট হিন্ট/সলিউশন যদি কোনো প্রোজেক্টের জন্য নির্দিষ্ট না থাকে
const defaultHints = [
  "প্রোজেক্টটি ছোট ছোট ধাপে ভাগ করুন।",
  "প্রথমে বেসিক ফাংশনালিটি ইমপ্লিমেন্ট করুন, তারপর এডভান্স ফিচার যোগ করুন।",
  "গুগল বা MDN docs এ কী ওয়ার্ড সার্চ করে সাহায্য নিন।"
];
const defaultSolution = "// আপনার সমাধান এখানে লিখুন। কোনো সমস্যা হলে নির্দ্বিধায় জিজ্ঞাসা করুন।";

const getProjectHints = (projectName) => {
  return hintsAndSolutions[projectName]?.hints || defaultHints;
};

const getProjectSolution = (projectName) => {
  return hintsAndSolutions[projectName]?.solution || defaultSolution;
};

// ---------- 10‑day roadmap data with enhanced projects and YouTube resources ----------
const roadmapData = [
  {
    day: 1,
    topic: "Variables & Data Types",
    time: "2 hours",
    tasks: [
      {
        text: "Learn var, let, const",
        description:
          "Understand the differences between var, let, and const. Practice declaring variables with each and see how hoisting and block scope work.",
      },
      {
        text: "Understand primitive types (string, number, boolean, null, undefined, symbol)",
        description:
          "Explore each primitive type, use typeof, and see how they behave in different contexts (e.g., falsy values, type coercion).",
      },
      {
        text: "Type coercion and checking with typeof",
        description:
          "Learn how JavaScript automatically converts types. Write small examples that demonstrate implicit and explicit coercion.",
      },
    ],
    projects: [
      "Age calculator (input birth year → age)",
      "Temperature converter (Celsius ↔ Fahrenheit)",
      "Simple interest calculator",
      "Greeting generator (Hello, [name]!)",
      "Random number generator between 1 and 100",
      "Basic calculator with +, -, *, /",
      "String reverser",
      "Character counter",
      "Currency converter (fixed rate)",
      "Simple voting eligibility checker",
      "Seconds to time converter (input seconds → hours:minutes:seconds)",
      "Simple shopping list total (with item prices)",
      "Age in dog years (human years → dog years)",
    ],
    cumulativeProjects: [
      "Build a simple profile card using variables (name, age, hobby)",
      "Create a program that swaps two variables without a temporary variable",
      "Make a 'seconds to hours:minutes:seconds' converter",
    ],
    youtube: [
      {
        channel: "freeCodeCamp",
        title: "JavaScript for Beginners (Variables & Data Types)",
        url: "https://youtu.be/W6NZfCO5SIk",
        description: "প্রথম ৩০ মিনিট দেখলেই হবে",
      },
      {
        channel: "The Net Ninja",
        title: "JavaScript Variables & Data Types (প্লেলিস্টের প্রথম ৫ টি ভিডিও)",
        url: "https://youtube.com/playlist?list=PL4cUxeGkcC9i9Ae2D9Ee1RvylH38dKuET",
        description: "",
      },
    ],
  },
  {
    day: 2,
    topic: "Operators & Expressions",
    time: "1.5 hours",
    tasks: [
      {
        text: "Arithmetic, assignment, comparison, logical operators",
        description:
          "Learn the basic operators: +, -, *, /, %, =, ==, ===, !=, !==, <, >, &&, ||, !. Write examples for each.",
      },
      {
        text: "Operator precedence",
        description:
          "Understand which operators are evaluated first. Use parentheses to change precedence and test complex expressions.",
      },
      {
        text: "Short‑circuit evaluation",
        description:
          "Learn how && and || can be used for conditional execution. Practice with common patterns like default values.",
      },
    ],
    projects: [
      "Even/Odd checker",
      "Leap year detector",
      "Max of three numbers",
      "Simple calculator with operator input",
      "Discount calculator (if price > 100 → 10% off)",
      "Grade calculator (marks → letter grade)",
      "BMI calculator",
      "Triangle type (equilateral, isosceles, scalene)",
      "Days in month (using switch)",
      "Rock‑Paper‑Scissors game logic",
      "Determine if a number is divisible by both 3 and 5",
      "Check if a character is a vowel or consonant",
      "Simple lottery number generator (random numbers with conditions)",
    ],
    cumulativeProjects: [
      "Build a calculator that uses both arithmetic and logical operators (e.g., check if a number is between 1 and 100 and even)",
      "Create a simple login system that checks username and password using comparison operators",
      "Write a program to determine if a year is a leap year and also a century year",
    ],
    youtube: [
      {
        channel: "Web Dev Simplified",
        title: "JavaScript Operators",
        url: "https://youtu.be/Fg7LwHxC-vM",
        description: "সম্পূর্ণ ভিডিও",
      },
      {
        channel: "The Net Ninja",
        title: "JavaScript Comparison & Logical Operators (প্লেলিস্টের পরবর্তী ভিডিও)",
        url: "https://youtube.com/playlist?list=PL4cUxeGkcC9i9Ae2D9Ee1RvylH38dKuET",
        description: "",
      },
    ],
  },
  {
    day: 3,
    topic: "Control Flow: Conditionals & Loops",
    time: "2.5 hours",
    tasks: [
      {
        text: "if, else if, else",
        description:
          "Write conditional statements to handle different paths. Practice nesting and avoiding common pitfalls.",
      },
      {
        text: "switch statement",
        description:
          "Use switch for multiple discrete cases. Compare with if‑else chains and understand fall‑through.",
      },
      {
        text: "for, while, do...while loops",
        description:
          "Learn iteration: for loop for known counts, while for unknown conditions, do...while for at least one execution.",
      },
      {
        text: "break and continue",
        description:
          "Control loop flow: break to exit early, continue to skip to next iteration. Use in practical examples.",
      },
    ],
    projects: [
      "FizzBuzz (1 to 100)",
      "Multiplication table generator",
      "Sum of numbers from 1 to N",
      "Factorial calculator",
      "Fibonacci sequence up to N",
      "Palindrome checker (string)",
      "Count vowels in a string",
      "Guess the number game",
      "Simple ATM simulation (withdraw/deposit)",
      "Print a pyramid pattern",
      "Find the largest among N numbers (without using array)",
      "Print all prime numbers up to N",
      "Simple calculator with history (store last 5 results)",
    ],
    cumulativeProjects: [
      "Combine loops and conditionals to print a FizzBuzz pattern but only for numbers that are prime",
      "Create a number guessing game with limited attempts and difficulty levels",
      "Write a program to print a diamond pattern using stars",
    ],
    youtube: [
      {
        channel: "freeCodeCamp",
        title: "JavaScript Loops & Conditionals (if/else, switch, for/while)",
        url: "https://youtu.be/PkZNo7MFNFg",
        description: "",
      },
      {
        channel: "Traversy Media",
        title: "JavaScript Loops Tutorial",
        url: "https://youtu.be/s9wW2PpJsmQ",
        description: "",
      },
    ],
  },
  {
    day: 4,
    topic: "Functions",
    time: "2 hours",
    tasks: [
      {
        text: "Function declarations vs expressions",
        description:
          "Understand hoisting differences. Write both styles and see when each is useful.",
      },
      {
        text: "Parameters, arguments, return values",
        description:
          "Pass data to functions and get results back. Practice with multiple parameters and returning early.",
      },
      {
        text: "Arrow functions",
        description:
          "Learn concise syntax, lexical this, and when arrow functions are appropriate.",
      },
      {
        text: "Default parameters, rest parameters",
        description:
          "Set default values for parameters and gather remaining arguments with rest. Write flexible functions.",
      },
    ],
    projects: [
      "Function to add two numbers",
      "Function to check prime number",
      "Function to reverse a string",
      "Function to find max in array",
      "Function to calculate average",
      "Function to generate random password",
      "Function to validate email (simple regex)",
      "Function to convert minutes to hours:minutes",
      "Function to calculate GCD",
      "Function to flatten a nested array",
      "Function to check if a string is a palindrome (case‑insensitive)",
      "Function to calculate the nth Fibonacci number (recursive and iterative)",
      "Function to convert Roman numerals to integers",
    ],
    cumulativeProjects: [
      "Create a function library (module) for all previous day projects",
      "Write a recursive function to solve Tower of Hanoi",
      "Build a memoized Fibonacci function",
    ],
    youtube: [
      {
        channel: "The Net Ninja",
        title: "JavaScript Functions (পুরো প্লেলিস্ট)",
        url: "https://youtu.be/FOD408a0EzU",
        description: "",
      },
      {
        channel: "Traversy Media",
        title: "JavaScript Functions Crash Course",
        url: "https://youtu.be/j1gWpzvCiqI",
        description: "",
      },
    ],
  },
  {
    day: 5,
    topic: "Arrays & Array Methods",
    time: "2.5 hours",
    tasks: [
      {
        text: "Creating, accessing, modifying arrays",
        description:
          "Create arrays using literals or constructors. Access elements by index and change them.",
      },
      {
        text: "push, pop, shift, unshift",
        description:
          "Add/remove from ends of arrays. Understand performance implications.",
      },
      {
        text: "map, filter, reduce, forEach",
        description:
          "Functional array methods: transform, filter, accumulate, and iterate. Practice with each.",
      },
      {
        text: "slice, splice, concat, spread operator",
        description:
          "Copy, extract, combine arrays. Learn difference between slice and splice.",
      },
    ],
    projects: [
      "Sum of array elements",
      "Filter out negative numbers",
      "Convert array of strings to uppercase",
      "Find duplicate values",
      "Sort array of numbers (ascending/descending)",
      "Remove falsy values from array",
      "Chunk array into groups",
      "Array intersection",
      "Shopping cart (add/remove items)",
      "Todo list (using array methods)",
      "Rotate array left by k positions",
      "Find the second largest element in array",
      "Merge two sorted arrays into one sorted array",
    ],
    cumulativeProjects: [
      "Implement a simple spreadsheet-like sum using reduce",
      "Create a function that takes an array of objects and groups them by a property",
      "Build a queue and stack using array methods",
    ],
    youtube: [
      {
        channel: "Web Dev Simplified",
        title: "JavaScript Array Methods (map, filter, reduce)",
        url: "https://youtu.be/R8rmfD9Y5-c",
        description: "",
      },
      {
        channel: "The Net Ninja",
        title: "JavaScript Arrays (প্লেলিস্টের অ্যারে অংশ)",
        url: "https://youtube.com/playlist?list=PL4cUxeGkcC9i9Ae2D9Ee1RvylH38dKuET",
        description: "",
      },
    ],
  },
  {
    day: 6,
    topic: "Objects & Object Methods",
    time: "2 hours",
    tasks: [
      {
        text: "Object literals, properties, methods",
        description:
          "Create objects with key-value pairs, add methods, and access properties using dot/bracket notation.",
      },
      {
        text: "this keyword",
        description:
          "Understand how this is bound in different contexts (global, function, method, arrow).",
      },
      {
        text: "Object.keys, Object.values, Object.entries",
        description:
          "Iterate over object properties using built‑in static methods.",
      },
      {
        text: "Destructuring, spread with objects",
        description:
          "Extract properties into variables and copy objects with spread.",
      },
    ],
    projects: [
      "Create a person object with name, age, greet method",
      "Object to represent a book (title, author, year)",
      "Library catalog (array of book objects)",
      "Update object property dynamically",
      "Clone an object (shallow vs deep)",
      "Count number of properties",
      "Convert object to query string",
      "Nested object access (safe navigation)",
      "Simple inventory management",
      "Student grade tracker (object per student)",
      "Create a car object with methods to start, stop, accelerate",
      "Simple phonebook (add, search, delete contacts using objects)",
      "Shopping cart with quantity and price (object per item)",
    ],
    cumulativeProjects: [
      "Create a nested object representing a company (departments, employees) and write functions to add/remove employees",
      "Build a simple JSON database using objects and arrays",
      "Implement a deep merge function for objects",
    ],
    youtube: [
      {
        channel: "The Net Ninja",
        title: "JavaScript Objects",
        url: "https://youtu.be/X0ipw1k7ygU",
        description: "",
      },
      {
        channel: "Traversy Media",
        title: "JavaScript Object Basics",
        url: "https://youtu.be/7c4Vp6R5pEY",
        description: "",
      },
    ],
  },
  {
    day: 7,
    topic: "DOM Manipulation",
    time: "3 hours",
    tasks: [
      {
        text: "Selecting elements (getElementById, querySelector)",
        description:
          "Use various methods to get references to DOM elements.",
      },
      {
        text: "Modifying content and attributes",
        description:
          "Change text, HTML, and attributes (src, href, class, etc.).",
      },
      {
        text: "Adding/removing classes, event listeners",
        description:
          "Use classList to toggle styles. Attach event handlers to respond to user actions.",
      },
      {
        text: "Creating and appending elements",
        description:
          "Dynamically create new elements and insert them into the page.",
      },
    ],
    projects: [
      "Change text of a paragraph on button click",
      "Toggle dark/light mode",
      "Simple form validation (show errors)",
      "Dynamic list (add/remove items)",
      "Image slider (next/prev buttons)",
      "Accordion (collapsible sections)",
      "Modal window (open/close)",
      "Character counter for textarea",
      "Progress bar that fills as you scroll",
      "Drag & drop simple element",
      "To‑do list with categories and filter",
      "Simple calculator with memory (M+, M-, MR, MC)",
      "Color picker (change background color using range inputs)",
    ],
    cumulativeProjects: [
      "Build a todo list with drag-and-drop reordering (using previous array methods and DOM)",
      "Create a dynamic table from an array of objects (Day 5 + DOM)",
      "Make a simple game (like tic-tac-toe) using DOM events",
    ],
    youtube: [
      {
        channel: "Traversy Media",
        title: "JavaScript DOM Crash Course (পুরো প্লেলিস্ট)",
        url: "https://youtube.com/playlist?list=PL4cUxeGkcC9i9Ae2D9Ee1RvylH38dKuET",
        description: "",
      },
      {
        channel: "freeCodeCamp",
        title: "DOM Manipulation",
        url: "https://youtu.be/5fb2aPlgoys",
        description: "",
      },
    ],
  },
  {
    day: 8,
    topic: "ES6+ Features",
    time: "2 hours",
    tasks: [
      {
        text: "Template literals",
        description:
          "Use backticks for multi‑line strings and interpolation.",
      },
      {
        text: "Destructuring (array & object)",
        description:
          "Extract values from arrays and objects into variables in a clean way.",
      },
      {
        text: "Spread/rest operators",
        description:
          "Expand iterables or collect remaining elements/arguments.",
      },
      {
        text: "Modules (import/export)",
        description:
          "Organize code into separate files using ES6 module syntax.",
      },
      {
        text: "Promises intro",
        description:
          "Understand the Promise object and its states (pending, resolved, rejected).",
      },
    ],
    projects: [
      "Rewrite old code using template literals",
      "Swap variables using destructuring",
      "Merge two arrays using spread",
      "Create a module that exports utility functions",
      "Simple promise example (setTimeout)",
      "Fetch data using promises (simulated)",
      "Async/await version of the above",
      "Use optional chaining to access nested props",
      "Default parameters in functions",
      "Tagged template example",
      "Use template literals to generate HTML dynamically",
      "Use spread to combine objects (merge config objects)",
      "Create a promise that resolves after random time and returns a value",
    ],
    cumulativeProjects: [
      "Refactor the todo list from Day 7 to use modules and localStorage",
      "Use destructuring to simplify function parameters in a complex object",
      "Create a promise-based delay function and use it in an async game loop",
    ],
    youtube: [
      {
        channel: "The Net Ninja",
        title: "ES6 Tutorial (destructuring, spread, modules, promises)",
        url: "https://youtube.com/playlist?list=PL4cUxeGkcC9i9Ae2D9Ee1RvylH38dKuET",
        description: "",
      },
      {
        channel: "Traversy Media",
        title: "JavaScript ES6 Features",
        url: "https://youtu.be/NCwa_xi0Uuc",
        description: "",
      },
    ],
  },
  {
    day: 9,
    topic: "Asynchronous JavaScript",
    time: "3 hours",
    tasks: [
      {
        text: "Callbacks, callback hell",
        description:
          "Pass functions as arguments to handle async results. See how nesting can become messy.",
      },
      {
        text: "Promises (then, catch, finally)",
        description:
          "Work with .then() and .catch() for better readability.",
      },
      {
        text: "Async/await",
        description:
          "Write async code that looks synchronous using async functions and await.",
      },
      {
        text: "Error handling with try/catch",
        description:
          "Catch errors in async/await using try/catch blocks.",
      },
      {
        text: "Fetch API",
        description:
          "Make HTTP requests using the built‑in fetch function.",
      },
    ],
    projects: [
      "Simulate a delay with setTimeout (callback)",
      "Convert callback to promise",
      "Fetch data from a public API (JSONPlaceholder)",
      "Display loading spinner while fetching",
      "Handle fetch errors gracefully",
      "Chain multiple API calls (first user, then posts)",
      "Async/await with Promise.all",
      "Build a simple currency converter (using API)",
      "Create a countdown timer with async/await",
      "Implement a debounce function",
      "Fetch and display random user data (randomuser.me API)",
      "Implement a simple image loader with async/await (load images one by one)",
      "Build a simple news headline ticker using setInterval and API",
    ],
    cumulativeProjects: [
      "Create a weather app that fetches data from an API and displays it (use previous DOM skills)",
      "Implement a simple REST client with async/await and error handling",
      "Build a real-time search with debounce (combine with Day 7)",
    ],
    youtube: [
      {
        channel: "Traversy Media",
        title: "Async JavaScript Crash Course (callbacks, promises, async/await)",
        url: "https://youtu.be/_8gHHBlbziw",
        description: "",
      },
      {
        channel: "Web Dev Simplified",
        title: "JavaScript Promises & Async/Await",
        url: "https://youtu.be/DHvZLI7Db8E",
        description: "",
      },
    ],
  },
  {
    day: 10,
    topic: "Event Handling & Advanced Topics",
    time: "2.5 hours",
    tasks: [
      {
        text: "Event delegation, bubbling, capturing",
        description:
          "Understand event propagation phases and how to handle events efficiently on parent elements.",
      },
      {
        text: "Prevent default, stop propagation",
        description:
          "Stop default browser actions or prevent event from bubbling.",
      },
      {
        text: "Custom events",
        description:
          "Create and dispatch your own events for loose coupling.",
      },
      {
        text: "Introduction to this in event handlers",
        description:
          "Learn how this is bound in event callbacks and how to fix it with arrow functions or bind.",
      },
      {
        text: "Web Storage API (localStorage)",
        description:
          "Store data persistently in the browser using localStorage and sessionStorage.",
      },
    ],
    projects: [
      "Click counter with event listener",
      "Dropdown menu that closes when clicking outside",
      "Todo list with localStorage persistence",
      "Drag and drop list (reorder items)",
      "Infinite scroll (load more on scroll)",
      "Keyboard shortcuts (e.g., Ctrl+S to save)",
      "Form with real‑time validation",
      "Paint app (draw on canvas with mouse)",
      "Stopwatch with start/pause/reset",
      "Simple game (catch falling objects)",
      "Drag and drop to upload area (highlight on drag over)",
      "Swipe detection on mobile (touch events)",
      "Double‑click to edit text (like inline edit)",
    ],
    cumulativeProjects: [
      "Build a complete kanban board (like Trello) using all concepts (drag-drop, localStorage, events)",
      "Create a browser-based code editor with syntax highlighting (optional challenge)",
      "Make a multiplayer game using WebSockets (if you're feeling adventurous)",
    ],
    youtube: [
      {
        channel: "Web Dev Simplified",
        title: "JavaScript Event Listeners",
        url: "https://youtu.be/7UstS0hsHgI",
        description: "",
      },
      {
        channel: "The Net Ninja",
        title: "LocalStorage & Event Delegation (প্লেলিস্টের শেষের দিকে)",
        url: "https://youtube.com/playlist?list=PL4cUxeGkcC9i9Ae2D9Ee1RvylH38dKuET",
        description: "",
      },
    ],
  },
  // New Day 11: Algorithms & Data Structures
  {
    day: 11,
    topic: "Algorithms & Data Structures Fundamentals",
    time: "4 hours",
    tasks: [
      {
        text: "Understand Big O notation and time/space complexity",
        description: "Learn how to analyze algorithm efficiency using Big O notation. Understand common complexities like O(1), O(n), O(log n), O(n²)."
      },
      {
        text: "Learn common data structures: Stack, Queue, Linked List",
        description: "Study the theory behind stacks, queues, and linked lists. Understand their operations and use cases."
      },
      {
        text: "Learn tree and graph basics",
        description: "Get introduced to trees (binary trees, BST) and graphs (directed/undirected, weighted). Learn about traversals: BFS, DFS."
      },
      {
        text: "Learn sorting algorithms: Bubble, Quick, Merge",
        description: "Understand how bubble sort, quick sort, and merge sort work. Compare their time complexities."
      },
      {
        text: "Learn searching algorithms: Binary Search",
        description: "Master binary search on sorted arrays. Implement both recursive and iterative versions."
      },
      {
        text: "Introduction to recursion and backtracking",
        description: "Learn recursion fundamentals and how backtracking can solve constraint satisfaction problems (e.g., N-Queens)."
      },
      {
        text: "Greedy algorithms and dynamic programming basics",
        description: "Understand greedy strategy and dynamic programming concepts. Practice with coin change and Fibonacci."
      },
    ],
    projects: [
      "Implement a Stack (with push, pop, peek, isEmpty)",
      "Implement a Queue (with enqueue, dequeue, front)",
      "Implement a Singly Linked List (insert, delete, search)",
      "Implement Binary Search Tree (insert, search, delete, traversal)",
      "Implement Graph using adjacency list (BFS, DFS)",
      "Implement Hash Table (with collision handling)",
      "Bubble Sort implementation",
      "Quick Sort implementation",
      "Merge Sort implementation",
      "Binary Search algorithm (recursive & iterative)",
      "Recursive Fibonacci (with memoization)",
      "Backtracking: N-Queens problem solver",
      "Greedy: Coin change problem",
      "Dijkstra's shortest path algorithm",
    ],
    cumulativeProjects: [
      "Build a simple pathfinding visualizer (using BFS/DFS on grid)",
      "Create a file system explorer using tree data structure",
      "Implement a small search engine with inverted index",
    ],
    youtube: [
      {
        channel: "freeCodeCamp",
        title: "JavaScript Data Structures (stack, queue, linked list)",
        url: "https://youtu.be/t2CEgPsws3U",
        description: "",
      },
      {
        channel: "freeCodeCamp",
        title: "JavaScript Algorithms (sorting, searching)",
        url: "https://youtube.com/playlist?list=PLWKjhJtqVAbkso-IbgiiP48n-O-JQA9PJ",
        description: "",
      },
    ],
  },
];

// ---------- Reusable Checkbox Component ----------
const Checkbox = ({ checked, onChange, label, disabled = false, className = "" }) => {
  const id = `checkbox-${Math.random()}`;
  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <div
        role="checkbox"
        aria-checked={checked}
        tabIndex={disabled ? -1 : 0}
        onClick={disabled ? undefined : onChange}
        onKeyDown={(e) => {
          if (!disabled && (e.key === " " || e.key === "Enter")) {
            e.preventDefault();
            onChange();
          }
        }}
        className={`w-5 h-5 rounded flex items-center justify-center transition cursor-pointer 
          ${disabled ? "opacity-40 cursor-not-allowed" : "hover:ring-2 hover:ring-blue-300"} 
          ${checked ? "bg-green-500 text-white" : "border-2 border-gray-400 bg-white"}`}
      >
        {checked && <CheckCircleSolid className="w-4 h-4" />}
      </div>
      {label && (
        <label htmlFor={id} className={`select-none ${disabled ? "text-gray-400" : ""}`}>
          {label}
        </label>
      )}
    </div>
  );
};

// ---------- Debugging Guide Data ----------
const debugErrors = [
  {
    name: "404 Not Found",
    description: "The server cannot find the requested resource.",
    cause: "URL is incorrect, file is missing, or the server route is wrong.",
    solution: "Check the URL path. Ensure the file exists and the server is running. If using an API, verify the endpoint.",
  },
  {
    name: "500 Internal Server Error",
    description: "The server encountered an unexpected condition.",
    cause: "Server‑side code error, misconfiguration, or database issue.",
    solution: "Check server logs. Validate input data. Ensure all required services are running.",
  },
  {
    name: "SyntaxError",
    description: "Invalid JavaScript syntax – the code cannot be parsed.",
    cause: "Missing bracket, parenthesis, or comma; using reserved keywords incorrectly.",
    solution: "Look at the line number in the error. Check for typos, unmatched braces, or missing quotes.",
  },
  {
    name: "ReferenceError",
    description: "A variable or function that doesn't exist is being used.",
    cause: "Variable not declared, misspelled name, or trying to access a variable outside its scope.",
    solution: "Declare the variable with `let`, `const`, or `var`. Check spelling and scope.",
  },
  {
    name: "TypeError",
    description: "A value is not of the expected type.",
    cause: "Calling a method on `undefined` or `null`, or using a number as a function.",
    solution: "Ensure the variable is defined and has the correct type. Use `console.log` to inspect values.",
  },
  {
    name: "undefined is not a function",
    description: "Trying to invoke something that is not a function.",
    cause: "Variable holds `undefined` instead of a function; misspelled function name.",
    solution: "Check if the function is properly defined and imported. Verify the object contains that method.",
  },
  {
    name: "Cannot read property '...' of undefined",
    description: "Accessing a property of an object that is `undefined`.",
    cause: "An object or array element is missing or not yet loaded.",
    solution: "Ensure the object exists before accessing its properties. Use optional chaining (`?.`) or default values.",
  },
  {
    name: "NaN (Not a Number)",
    description: "A mathematical operation resulted in an invalid number.",
    cause: "Performing arithmetic with non‑numeric strings, or dividing by zero.",
    solution: "Validate inputs with `isNaN()` or `Number.isNaN()`. Convert strings to numbers using `Number()` or `parseInt()`.",
  },
  {
    name: "Infinity",
    description: "A number exceeds the maximum representable value.",
    cause: "Division by zero, or overflow in a calculation.",
    solution: "Check for division by zero. Use finite bounds or handle with `isFinite()`.",
  },
  {
    name: "Unhandled Promise Rejection",
    description: "A promise rejected but no `.catch()` or try/catch was provided.",
    cause: "Async operation failed and error wasn't caught.",
    solution: "Add `.catch()` to the promise chain, or wrap `await` in a try/catch block.",
  },
  {
    name: "NetworkError",
    description: "A network request failed (e.g., fetch, XHR).",
    cause: "Internet disconnected, server unreachable, CORS issues, or invalid URL.",
    solution: "Check your network connection. Verify the URL and server status. For CORS, ensure the server sends appropriate headers.",
  },
  {
    name: "CORS Error",
    description: "Cross‑Origin Resource Sharing blocked the request.",
    cause: "Trying to fetch from a different domain without proper CORS headers.",
    solution: "Use a proxy, or the server must include `Access‑Control‑Allow‑Origin` header. For development, consider browser extensions or a local proxy.",
  },
];

export default function JavaScriptRoadmap() {
  const [expandedDay, setExpandedDay] = useState(null);
  const [completedDays, setCompletedDays] = useState(() => {
    const saved = localStorage.getItem("completedDays");
    return saved ? JSON.parse(saved) : [];
  });
  const [completedTasks, setCompletedTasks] = useState(() => {
    const saved = localStorage.getItem("completedTasks");
    return saved ? JSON.parse(saved) : {};
  });
  const [completedProjects, setCompletedProjects] = useState(() => {
    const saved = localStorage.getItem("completedProjects");
    return saved ? JSON.parse(saved) : {};
  });
  const [completedCumulative, setCompletedCumulative] = useState(() => {
    const saved = localStorage.getItem("completedCumulative");
    return saved ? JSON.parse(saved) : {};
  });
  const [deadlines, setDeadlines] = useState(() => {
    const saved = localStorage.getItem("deadlines");
    return saved ? JSON.parse(saved) : {};
  });
  const [modalProject, setModalProject] = useState(null);
  const [modalTask, setModalTask] = useState(null);
  const [showDebugModal, setShowDebugModal] = useState(false);
  const [fontSize, setFontSize] = useState("text-lg");
  const [bgTheme, setBgTheme] = useState(() => {
    const saved = localStorage.getItem("bgTheme");
    return saved ? saved : "dark";
  });
  const [dayGridCols, setDayGridCols] = useState(() => {
    const saved = localStorage.getItem("dayGridCols");
    return saved ? Number(saved) : 1;
  });
  const [innerGridCols, setInnerGridCols] = useState(() => {
    const saved = localStorage.getItem("innerGridCols");
    return saved ? Number(saved) : 2;
  });

  // Hint & Solution modals state
  const [hintModal, setHintModal] = useState(null); // { projectName, hints, showAll }
  const [solutionModal, setSolutionModal] = useState(null); // { projectName, solution }

  // Refs for date inputs
  const dateInputRefs = useRef({});

  // Persist to localStorage
  useEffect(() => {
    localStorage.setItem("completedDays", JSON.stringify(completedDays));
  }, [completedDays]);
  useEffect(() => {
    localStorage.setItem("completedTasks", JSON.stringify(completedTasks));
  }, [completedTasks]);
  useEffect(() => {
    localStorage.setItem("completedProjects", JSON.stringify(completedProjects));
  }, [completedProjects]);
  useEffect(() => {
    localStorage.setItem("completedCumulative", JSON.stringify(completedCumulative));
  }, [completedCumulative]);
  useEffect(() => {
    localStorage.setItem("deadlines", JSON.stringify(deadlines));
  }, [deadlines]);
  useEffect(() => {
    localStorage.setItem("dayGridCols", dayGridCols);
  }, [dayGridCols]);
  useEffect(() => {
    localStorage.setItem("innerGridCols", innerGridCols);
  }, [innerGridCols]);
  useEffect(() => {
    localStorage.setItem("bgTheme", bgTheme);
  }, [bgTheme]);

  const toggleDayComplete = useCallback(
    (dayNumber) => {
      setCompletedDays((prev) =>
        prev.includes(dayNumber) ? prev.filter((d) => d !== dayNumber) : [...prev, dayNumber]
      );
    },
    []
  );

  const toggleTaskComplete = useCallback((dayNumber, taskIndex) => {
    setCompletedTasks((prev) => {
      const dayTasks = prev[dayNumber] || [];
      if (dayTasks.includes(taskIndex)) {
        return { ...prev, [dayNumber]: dayTasks.filter((idx) => idx !== taskIndex) };
      } else {
        return { ...prev, [dayNumber]: [...dayTasks, taskIndex] };
      }
    });
  }, []);

  const toggleProjectComplete = useCallback((dayNumber, projectIndex) => {
    setCompletedProjects((prev) => {
      const dayProjects = prev[dayNumber] || [];
      if (dayProjects.includes(projectIndex)) {
        return { ...prev, [dayNumber]: dayProjects.filter((idx) => idx !== projectIndex) };
      } else {
        return { ...prev, [dayNumber]: [...dayProjects, projectIndex] };
      }
    });
  }, []);

  const toggleCumulativeComplete = useCallback(
    (dayNumber, projectIndex) => {
      if (!areCumulativeUnlocked(dayNumber)) return;
      setCompletedCumulative((prev) => {
        const dayProjects = prev[dayNumber] || [];
        if (dayProjects.includes(projectIndex)) {
          return { ...prev, [dayNumber]: dayProjects.filter((idx) => idx !== projectIndex) };
        } else {
          return { ...prev, [dayNumber]: [...dayProjects, projectIndex] };
        }
      });
    },
    [completedDays]
  );

  const isAllTasksCompleted = useCallback(
    (dayNumber, totalTasks) => {
      const dayCompleted = completedTasks[dayNumber] || [];
      return dayCompleted.length === totalTasks;
    },
    [completedTasks]
  );

  const areCumulativeUnlocked = useCallback(
    (dayNumber) => {
      for (let i = 1; i < dayNumber; i++) {
        if (!completedDays.includes(i)) return false;
      }
      return true;
    },
    [completedDays]
  );

  const setDeadline = useCallback((dayNumber, date) => {
    setDeadlines((prev) => ({ ...prev, [dayNumber]: date }));
  }, []);

  const removeDeadline = useCallback((dayNumber) => {
    setDeadlines((prev) => {
      const newDeadlines = { ...prev };
      delete newDeadlines[dayNumber];
      return newDeadlines;
    });
  }, []);

  const getDaysRemaining = useCallback((deadline) => {
    if (!deadline) return null;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const target = new Date(deadline);
    target.setHours(0, 0, 0, 0);
    const diffTime = target - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  }, []);

  const toggleDay = useCallback((day) => {
    setExpandedDay((prev) => (prev === day ? null : day));
  }, []);

  const collapseAll = useCallback(() => {
    setExpandedDay(null);
  }, []);

  const totalDays = roadmapData.length;
  const completedCount = completedDays.length;
  const progressPercentage = useMemo(
    () => (completedCount / totalDays) * 100,
    [completedCount, totalDays]
  );

  // Theme classes
  const bgClasses = {
    light: "bg-gray-50 text-gray-800",
    dark: "bg-gray-900 text-gray-100",
    sepia: "bg-amber-50 text-gray-800",
  };

  // Helper to get theme‑aware text color classes
  const getTextColor = useCallback(
    (type = "base") => {
      if (bgTheme === "dark") {
        switch (type) {
          case "heading":
            return "text-white";
          case "subheading":
            return "text-gray-100";
          case "base":
            return "text-gray-200";
          case "muted":
            return "text-gray-400";
          case "accent":
            return "text-blue-300";
          case "success":
            return "text-green-300";
          case "warning":
            return "text-yellow-300";
          default:
            return "text-gray-200";
        }
      } else if (bgTheme === "sepia") {
        switch (type) {
          case "heading":
            return "text-gray-800";
          case "subheading":
            return "text-gray-700";
          case "base":
            return "text-gray-700";
          case "muted":
            return "text-gray-500";
          case "accent":
            return "text-blue-600";
          case "success":
            return "text-green-600";
          case "warning":
            return "text-yellow-600";
          default:
            return "text-gray-700";
        }
      } else {
        // light
        switch (type) {
          case "heading":
            return "text-gray-800";
          case "subheading":
            return "text-gray-700";
          case "base":
            return "text-gray-700";
          case "muted":
            return "text-gray-500";
          case "accent":
            return "text-blue-600";
          case "success":
            return "text-green-600";
          case "warning":
            return "text-yellow-600";
          default:
            return "text-gray-700";
        }
      }
    },
    [bgTheme]
  );

  const getBgColor = useCallback(
    (type = "card") => {
      if (bgTheme === "dark") {
        switch (type) {
          case "card":
            return "bg-gray-800";
          case "cardHover":
            return "hover:bg-gray-700";
          case "section":
            return "bg-gray-800/50";
          default:
            return "bg-gray-800";
        }
      } else if (bgTheme === "sepia") {
        switch (type) {
          case "card":
            return "bg-amber-100";
          case "cardHover":
            return "hover:bg-amber-200";
          case "section":
            return "bg-amber-100/50";
          default:
            return "bg-amber-100";
        }
      } else {
        // light
        switch (type) {
          case "card":
            return "bg-white";
          case "cardHover":
            return "hover:bg-gray-100";
          case "section":
            return "bg-gray-50";
          default:
            return "bg-white";
        }
      }
    },
    [bgTheme]
  );

  // Font size helpers
  const getHeadingSize = useCallback(() => {
    if (fontSize === "text-sm") return "text-xl md:text-2xl";
    if (fontSize === "text-base") return "text-2xl md:text-3xl";
    return "text-3xl md:text-4xl";
  }, [fontSize]);

  const getSubheadingSize = useCallback(() => {
    if (fontSize === "text-sm") return "text-lg";
    if (fontSize === "text-base") return "text-xl";
    return "text-2xl";
  }, [fontSize]);

  const getNormalTextSize = useCallback(() => fontSize, [fontSize]);
  const getSmallTextSize = useCallback(() => {
    if (fontSize === "text-sm") return "text-sm";
    if (fontSize === "text-base") return "text-base";
    return "text-lg";
  }, [fontSize]);

  // Generate a unique background color for each day card based on theme
  const getDayBackgroundColor = useCallback(
    (day) => {
      const hue = (day * 37) % 360;
      switch (bgTheme) {
        case "light":
          return `hsl(${hue}, 70%, 85%)`;
        case "dark":
          return `hsl(${hue}, 60%, 30%)`;
        case "sepia":
          const warmHue = 30 + ((day * 23) % 40);
          return `hsl(${warmHue}, 50%, 75%)`;
        default:
          return "white";
      }
    },
    [bgTheme]
  );

  return (
    <div
      className={`max-w-7xl mx-auto px-4 py-6 transition-colors duration-300 ${bgClasses[bgTheme]}`}
    >
      {/* Header & Controls */}
      <div className="mb-8">
        <div className="flex flex-col gap-4 mb-4 sm:flex-row sm:items-center sm:justify-between">
          <h2 className={`text-4xl font-bold ${getTextColor("heading")}`}>
            📚 10‑Day JavaScript Roadmap
          </h2>
          <div className="flex flex-wrap items-center gap-3">
            {/* Font size controls */}
            <div className={`flex items-center gap-1 rounded-lg shadow-sm p-1 ${getBgColor("card")}`}>
              {["text-sm", "text-base", "text-lg"].map((size) => (
                <button
                  key={size}
                  onClick={() => setFontSize(size)}
                  className={`px-3 py-1 rounded-md transition ${
                    fontSize === size
                      ? "bg-blue-500 text-white"
                      : `${getBgColor("cardHover")} ${getTextColor("base")}`
                  }`}
                  title={`${size === "text-sm" ? "Small" : size === "text-base" ? "Medium" : "Large"} text`}
                  aria-pressed={fontSize === size}
                >
                  A
                </button>
              ))}
            </div>

            {/* Day Grid columns controls */}
            <div className={`flex items-center gap-1 rounded-lg shadow-sm p-1 ${getBgColor("card")}`}>
              <span className={`text-xs font-medium px-2 ${getTextColor("muted")}`}>Days:</span>
              {[1, 2, 3, 4].map((cols) => (
                <button
                  key={cols}
                  onClick={() => setDayGridCols(cols)}
                  className={`px-3 py-1 rounded-md transition ${
                    dayGridCols === cols
                      ? "bg-blue-500 text-white"
                      : `${getBgColor("cardHover")} ${getTextColor("base")}`
                  }`}
                  title={`${cols} column${cols > 1 ? "s" : ""} for day cards`}
                  aria-pressed={dayGridCols === cols}
                >
                  {cols}
                </button>
              ))}
            </div>

            {/* Inner Grid columns controls */}
            <div className={`flex items-center gap-1 rounded-lg shadow-sm p-1 ${getBgColor("card")}`}>
              <span className={`text-xs font-medium px-2 ${getTextColor("muted")}`}>Inside:</span>
              {[1, 2, 3, 4].map((cols) => (
                <button
                  key={cols}
                  onClick={() => setInnerGridCols(cols)}
                  className={`px-3 py-1 rounded-md transition ${
                    innerGridCols === cols
                      ? "bg-blue-500 text-white"
                      : `${getBgColor("cardHover")} ${getTextColor("base")}`
                  }`}
                  title={`${cols} column${cols > 1 ? "s" : ""} for tasks & projects`}
                  aria-pressed={innerGridCols === cols}
                >
                  {cols}
                </button>
              ))}
            </div>

            {/* Theme controls */}
            <div className={`flex items-center gap-1 rounded-lg shadow-sm p-1 ${getBgColor("card")}`}>
              {["light", "dark", "sepia"].map((theme) => (
                <button
                  key={theme}
                  onClick={() => setBgTheme(theme)}
                  className={`px-3 py-1 rounded-md transition ${
                    bgTheme === theme
                      ? "bg-blue-500 text-white"
                      : `${getBgColor("cardHover")} ${getTextColor("base")}`
                  }`}
                  title={`${theme.charAt(0).toUpperCase() + theme.slice(1)} mode`}
                  aria-pressed={bgTheme === theme}
                >
                  {theme === "light" && "☀️ Light"}
                  {theme === "dark" && "🌙 Dark"}
                  {theme === "sepia" && "📜 Sepia"}
                </button>
              ))}
            </div>

            {/* Debug Guide Button */}
            <button
              onClick={() => setShowDebugModal(true)}
              className={`px-3 py-1 rounded-lg shadow-sm transition ${getBgColor("card")} ${getTextColor(
                "base"
              )} ${getBgColor("cardHover")}`}
              title="Open debugging guide"
            >
              🐞 Debug Guide
            </button>

            {/* Collapse all button */}
            <button
              onClick={collapseAll}
              className={`px-3 py-1 rounded-lg shadow-sm transition ${getBgColor("card")} ${getTextColor(
                "base"
              )} ${getBgColor("cardHover")}`}
              title="Collapse all days"
            >
              Collapse all
            </button>
          </div>
        </div>

        {/* Instructions - now theme aware */}
        <div
          className={`border-l-4 p-4 mb-6 rounded-lg ${
            bgTheme === "dark"
              ? "bg-blue-900/30 border-blue-400 text-blue-100"
              : bgTheme === "sepia"
              ? "bg-amber-200 border-amber-600 text-amber-800"
              : "bg-blue-50 border-blue-500 text-blue-800"
          }`}
        >
          <h3 className={`font-semibold mb-2 text-xl ${bgTheme === "dark" ? "text-blue-200" : ""}`}>
            📖 How to use:
          </h3>
          <ul className={`list-disc list-inside space-y-1 text-base md:text-lg ${
            bgTheme === "dark" ? "text-blue-100" : "text-blue-700"
          }`}>
            <li>Click on a day to see its tasks and practice projects.</li>
            <li>
              <span className="font-bold">Check the box</span> next to each task/project to mark it as
              completed.
            </li>
            <li>
              When all tasks of a day are done, the day header turns yellow. Then you can click the{" "}
              <span className="font-bold">✔️ button</span> to mark the whole day as completed
              (green).
            </li>
            <li>
              <span className="font-bold">Bonus Projects</span> (under "🏆 Bonus Projects") are
              always visible, but they are <span className="font-bold">locked (🔒)</span> until you
              complete all previous days. Once unlocked, you can mark them as done.
            </li>
            <li>
              Each project card now shows <span className="font-bold">required concepts/tags</span>{" "}
              (e.g., function, API, DOM) to help you know what you'll practice.
            </li>
            <li>
              Set a <span className="font-bold">deadline</span> for each day using the calendar
              icon. It will show days remaining.
            </li>
            <li>
              Click the <span className="font-bold">🔍</span> icon on any project to see detailed
              description in a popup.
            </li>
            <li>
              Click the <span className="font-bold">ℹ️</span> icon next to each task to see detailed
              instructions.
            </li>
            <li>
              Click the <span className="font-bold">🐞 Debug Guide</span> button to see common
              JavaScript errors and how to fix them.
            </li>
            <li>
              <span className="font-bold">New!</span> Each project now has <span className="font-bold">💡 Hint</span> and <span className="font-bold">🔍 Solution</span> buttons to help you when you're stuck.
            </li>
            <li>
              <span className="font-bold">New!</span> Each day now has a <span className="font-bold">📺 Recommended Tutorials</span> section with curated YouTube links.
            </li>
            <li>Your progress and deadlines are saved automatically.</li>
            <li>
              Use the A A A buttons to adjust text size. Use Days/Inside buttons to change columns.
              Choose a theme.
            </li>
          </ul>
        </div>

        {/* Progress Bar */}
        <div className={`p-4 rounded-lg shadow-sm ${getBgColor("card")}`}>
          <div className="flex items-center justify-between mb-2">
            <span className={`text-base font-medium ${getTextColor("base")}`}>
              Total Progress: {completedCount}/{totalDays} Days Completed
            </span>
            <span className="text-base font-medium text-blue-600">
              {Math.round(progressPercentage)}%
            </span>
          </div>
          <div className="w-full h-3 bg-gray-200 rounded-full">
            <div
              className="h-3 transition-all duration-500 rounded-full bg-gradient-to-r from-blue-400 to-blue-600"
              style={{ width: `${progressPercentage}%` }}
            ></div>
          </div>
        </div>
      </div>

      {/* Roadmap Cards Grid */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: `repeat(${dayGridCols}, minmax(300px, 1fr))`,
          gap: "1.5rem",
          overflowX: "auto",
          paddingBottom: "0.5rem",
        }}
        className="transition-all"
      >
        {roadmapData.map((day) => {
          const isCompleted = completedDays.includes(day.day);
          const allTasksDone = day.tasks.every((_, idx) => (completedTasks[day.day] || []).includes(idx));
          const dayCompletedTasks = completedTasks[day.day] || [];
          const dayCompletedProjects = completedProjects[day.day] || [];
          const isExpanded = expandedDay === day.day;
          const deadline = deadlines[day.day];
          const daysRemaining = deadline ? getDaysRemaining(deadline) : null;
          const cumulativeUnlocked = areCumulativeUnlocked(day.day);
          const completedCumulativeForDay = completedCumulative[day.day] || [];

          // Unique background color for this card
          const cardBgColor = getDayBackgroundColor(day.day);

          return (
            <div
              key={day.day}
              className={`rounded-xl shadow-lg overflow-hidden transition-all ${
                isCompleted
                  ? "border-l-4 border-green-500"
                  : allTasksDone
                  ? "border-l-4 border-yellow-500"
                  : ""
              } ${isExpanded ? "row-span-2" : ""}`}
              style={{ backgroundColor: cardBgColor }}
            >
              {/* Day Header */}
              <div className="flex items-center justify-between p-5">
                <div className="flex-1 cursor-pointer" onClick={() => toggleDay(day.day)}>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3
                      className={`${getHeadingSize()} font-semibold ${
                        isCompleted
                          ? "text-green-600"
                          : allTasksDone
                          ? "text-yellow-600"
                          : getTextColor("heading")
                      }`}
                    >
                      Day {day.day}: {day.topic}
                    </h3>
                    {isCompleted && (
                      <span className="inline-flex items-center gap-1 px-2 py-1 text-sm text-green-700 bg-green-100 rounded-full">
                        <CheckCircleSolid className="w-4 h-4" /> Done
                      </span>
                    )}
                    {!isCompleted && allTasksDone && (
                      <span className="inline-flex items-center gap-1 px-2 py-1 text-sm text-yellow-700 bg-yellow-100 rounded-full">
                        <CheckCircleSolid className="w-4 h-4" /> All Tasks Done
                      </span>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-4 mt-2">
                    <p className={`${getSmallTextSize()} ${getTextColor("muted")} flex items-center gap-1`}>
                      <span>⏱️</span> {day.time}
                    </p>
                    <p className={`${getSmallTextSize()} ${getTextColor("muted")}`}>
                      Tasks: {dayCompletedTasks.length}/{day.tasks.length}
                    </p>
                    <p className={`${getSmallTextSize()} ${getTextColor("muted")}`}>
                      Projects: {dayCompletedProjects.length}/{day.projects.length}
                    </p>
                    {deadline && (
                      <p
                        className={`${getSmallTextSize()} flex items-center gap-1 ${
                          daysRemaining < 0
                            ? "text-red-400"
                            : daysRemaining === 0
                            ? "text-orange-400"
                            : "text-green-400"
                        }`}
                      >
                        <CalendarIcon className="w-4 h-4" />
                        {daysRemaining < 0
                          ? `${Math.abs(daysRemaining)} days overdue`
                          : daysRemaining === 0
                          ? "Today"
                          : `${daysRemaining} days left`}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {/* Deadline button */}
                  <div className="relative">
                    <button
                      onClick={() => {
                        if (dateInputRefs.current[day.day]) {
                          dateInputRefs.current[day.day].showPicker
                            ? dateInputRefs.current[day.day].showPicker()
                            : dateInputRefs.current[day.day].click();
                        }
                      }}
                      className={`p-2 rounded-full transition ${
                        deadline
                          ? "text-blue-400 hover:bg-blue-900/30"
                          : `${getTextColor("muted")} hover:bg-gray-700`
                      }`}
                      title={deadline ? "Change or remove deadline" : "Set deadline"}
                      aria-label="Set deadline"
                    >
                      <CalendarIcon className="w-5 h-5" />
                    </button>
                    <input
                      type="date"
                      ref={(el) => (dateInputRefs.current[day.day] = el)}
                      value={deadline || ""}
                      onChange={(e) => {
                        if (e.target.value) setDeadline(day.day, e.target.value);
                        else removeDeadline(day.day);
                      }}
                      className="absolute inset-0 w-full h-full opacity-0 pointer-events-none"
                      tabIndex={-1}
                      aria-hidden="true"
                    />
                    {deadline && (
                      <button
                        onClick={() => removeDeadline(day.day)}
                        className="absolute -top-1 -right-1 bg-red-900/30 rounded-full p-0.5 text-red-400 hover:bg-red-900/50"
                        title="Remove deadline"
                        aria-label="Remove deadline"
                      >
                        <XMarkIcon className="w-3 h-3" />
                      </button>
                    )}
                  </div>

                  {/* Day completion toggle */}
                  <button
                    onClick={() => toggleDayComplete(day.day)}
                    className={`p-2 rounded-full transition ${
                      isCompleted
                        ? "text-green-400 hover:bg-green-900/30"
                        : `${getTextColor("muted")} hover:bg-gray-700`
                    }`}
                    title={isCompleted ? "Mark day as incomplete" : "Mark day as completed"}
                    aria-label={isCompleted ? "Mark day incomplete" : "Mark day complete"}
                  >
                    {isCompleted ? (
                      <CheckCircleSolid className="w-5 h-5" />
                    ) : (
                      <CheckCircleIcon className="w-5 h-5" />
                    )}
                  </button>

                  {/* Expand/collapse */}
                  <button
                    className={`p-2 rounded-full transition ${getTextColor("muted")} hover:bg-gray-700`}
                    onClick={() => toggleDay(day.day)}
                    aria-label={isExpanded ? "Collapse day" : "Expand day"}
                  >
                    {isExpanded ? (
                      <ChevronUpIcon className="w-5 h-5" />
                    ) : (
                      <ChevronDownIcon className="w-5 h-5" />
                    )}
                  </button>
                </div>
              </div>

              {/* Expanded content */}
              {isExpanded && (
                <div
                  className={`px-5 pb-5 border-t pt-4 ${
                    bgTheme === "dark" ? "border-gray-700" : bgTheme === "sepia" ? "border-amber-300" : ""
                  }`}
                >
                  {/* Tasks with checkboxes and info icon */}
                  <div className={`mb-5 p-3 rounded-lg ${
                    bgTheme === "dark" ? "bg-blue-900/20" : bgTheme === "sepia" ? "bg-amber-200/50" : "bg-blue-50"
                  }`}>
                    <h4 className={`${getSubheadingSize()} font-semibold mb-3 flex items-center gap-2 ${getTextColor("heading")}`}>
                      <span className={`p-1 rounded ${
                        bgTheme === "dark" ? "bg-blue-800 text-blue-200" : "bg-blue-100 text-blue-700"
                      }`}>📋</span> Tasks
                    </h4>
                    <div
                      style={{
                        display: "grid",
                        gridTemplateColumns: `repeat(${innerGridCols}, minmax(200px, 1fr))`,
                        gap: "1rem",
                        overflowX: "auto",
                        paddingBottom: "0.25rem",
                      }}
                    >
                      {day.tasks.map((task, idx) => {
                        const isTaskDone = dayCompletedTasks.includes(idx);
                        return (
                          <div
                            key={idx}
                            className={`flex items-start gap-2 p-3 rounded-lg transition ${
                              isTaskDone
                                ? bgTheme === "dark"
                                  ? "bg-green-900/30"
                                  : "bg-green-50"
                                : bgTheme === "dark"
                                ? "hover:bg-gray-700"
                                : "hover:bg-gray-100"
                            }`}
                          >
                            <Checkbox
                              checked={isTaskDone}
                              onChange={() => toggleTaskComplete(day.day, idx)}
                              className="mt-0.5"
                            />
                            <span
                              className={`text-base ${
                                isTaskDone
                                  ? "line-through text-green-600"
                                  : getTextColor("base")
                              }`}
                            >
                              {task.text}
                            </span>
                            <button
                              onClick={() =>
                                setModalTask({
                                  day: day.day,
                                  taskName: task.text,
                                  description: task.description,
                                })
                              }
                              className={`ml-auto transition ${
                                bgTheme === "dark" ? "text-gray-400 hover:text-blue-300" : "text-gray-400 hover:text-blue-500"
                              }`}
                              title="View task details"
                              aria-label="View task details"
                            >
                              <InformationCircleIcon className="w-5 h-5" />
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Regular Projects */}
                  <div className={`mb-5 p-3 rounded-lg ${
                    bgTheme === "dark" ? "bg-green-900/20" : bgTheme === "sepia" ? "bg-amber-200/50" : "bg-green-50"
                  }`}>
                    <h4 className={`${getSubheadingSize()} font-semibold mb-3 flex items-center gap-2 ${getTextColor("heading")}`}>
                      <span className={`p-1 rounded ${
                        bgTheme === "dark" ? "bg-green-800 text-green-200" : "bg-green-100 text-green-700"
                      }`}>🚀</span> Projects
                    </h4>
                    <div
                      style={{
                        display: "grid",
                        gridTemplateColumns: `repeat(${innerGridCols}, minmax(250px, 1fr))`,
                        gap: "1rem",
                        overflowX: "auto",
                        paddingBottom: "0.25rem",
                      }}
                    >
                      {day.projects.map((project, idx) => {
                        const isProjectDone = dayCompletedProjects.includes(idx);
                        const requirements = getProjectRequirements(project);
                        return (
                          <div
                            key={idx}
                            className={`p-4 rounded-lg border transition shadow-sm ${
                              bgTheme === "dark"
                                ? "bg-gray-800 border-gray-700 hover:border-blue-500"
                                : bgTheme === "sepia"
                                ? "bg-amber-100 border-amber-300 hover:border-blue-500"
                                : "bg-white border-gray-200 hover:border-blue-300"
                            }`}
                          >
                            <div className="flex items-start gap-2">
                              <Checkbox
                                checked={isProjectDone}
                                onChange={() => toggleProjectComplete(day.day, idx)}
                                className="mt-0.5 flex-shrink-0"
                              />
                              <div className="flex-1 min-w-0">
                                <div className="flex items-start justify-between">
                                  <div className={`font-semibold text-base mb-1 ${getTextColor("accent")} break-words`}>
                                    {idx + 1}. {project}
                                  </div>
                                  <button
                                    onClick={() =>
                                      setModalProject({
                                        day: day.day,
                                        projectName: project,
                                        description: getProjectDescription(project),
                                      })
                                    }
                                    className={`transition p-1 flex-shrink-0 ${
                                      bgTheme === "dark" ? "text-gray-400 hover:text-blue-300" : "text-gray-500 hover:text-blue-600"
                                    }`}
                                    title="View details"
                                    aria-label="View project details"
                                  >
                                    <span className="text-lg">🔍</span>
                                  </button>
                                </div>
                                <p className={`text-sm ${getTextColor("muted")} mb-2`}>
                                  {getProjectDescription(project).substring(0, 80)}...
                                </p>
                                <div className="flex flex-wrap gap-1 mt-1">
                                  {requirements.map((req, i) => (
                                    <span
                                      key={i}
                                      className={`text-xs px-2 py-1 rounded-full ${
                                        bgTheme === "dark"
                                          ? "bg-gray-700 text-gray-300"
                                          : bgTheme === "sepia"
                                          ? "bg-amber-200 text-gray-700"
                                          : "bg-gray-200 text-gray-700"
                                      }`}
                                    >
                                      {req}
                                    </span>
                                  ))}
                                </div>
                                {/* Hint & Solution Buttons */}
                                <div className="flex gap-2 mt-3">
                                  <button
                                    onClick={() => setHintModal({ projectName: project, hints: getProjectHints(project), showAll: false })}
                                    className="px-2 py-1 text-xs text-white transition bg-yellow-500 rounded hover:bg-yellow-600"
                                  >
                                    💡 Hint
                                  </button>
                                  <button
                                    onClick={() => setSolutionModal({ projectName: project, solution: getProjectSolution(project) })}
                                    className="px-2 py-1 text-xs text-white transition bg-green-500 rounded hover:bg-green-600"
                                  >
                                    🔍 Solution
                                  </button>
                                </div>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* YouTube Resources */}
                  {day.youtube && day.youtube.length > 0 && (
                    <div className={`mb-5 p-3 rounded-lg ${
                      bgTheme === "dark" ? "bg-red-900/20" : bgTheme === "sepia" ? "bg-amber-200/50" : "bg-red-50"
                    }`}>
                      <h4 className={`${getSubheadingSize()} font-semibold mb-3 flex items-center gap-2 ${getTextColor("heading")}`}>
                        <span className={`p-1 rounded ${
                          bgTheme === "dark" ? "bg-red-800 text-red-200" : "bg-red-100 text-red-700"
                        }`}>📺</span> Recommended Tutorials
                      </h4>
                      <div
                        style={{
                          display: "grid",
                          gridTemplateColumns: `repeat(${Math.min(innerGridCols, 2)}, minmax(200px, 1fr))`,
                          gap: "1rem",
                          overflowX: "auto",
                          paddingBottom: "0.25rem",
                        }}
                      >
                        {day.youtube.map((yt, idx) => (
                          <a
                            key={idx}
                            href={yt.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={`block p-3 rounded-lg border transition ${
                              bgTheme === "dark"
                                ? "bg-gray-800 border-gray-700 hover:border-red-500"
                                : bgTheme === "sepia"
                                ? "bg-amber-100 border-amber-300 hover:border-red-500"
                                : "bg-white border-gray-200 hover:border-red-300"
                            }`}
                          >
                            <div className="mb-1 text-sm font-medium text-red-600 dark:text-red-400">
                              {yt.channel}
                            </div>
                            <div className={`text-sm ${getTextColor("base")}`}>
                              {yt.title}
                            </div>
                            {yt.description && (
                              <div className={`text-xs mt-1 ${getTextColor("muted")}`}>
                                {yt.description}
                              </div>
                            )}
                          </a>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Cumulative Projects */}
                  {day.cumulativeProjects && day.cumulativeProjects.length > 0 && (
                    <div className={`p-3 rounded-lg ${
                      bgTheme === "dark" ? "bg-purple-900/20" : bgTheme === "sepia" ? "bg-amber-200/50" : "bg-purple-50"
                    }`}>
                      <h4 className={`${getSubheadingSize()} font-semibold mb-3 flex items-center gap-2 ${getTextColor("heading")}`}>
                        <span className={`p-1 rounded ${
                          bgTheme === "dark" ? "bg-purple-800 text-purple-200" : "bg-purple-100 text-purple-700"
                        }`}>🏆</span> Bonus Projects (Cumulative)
                        {!cumulativeUnlocked && (
                          <span className={`ml-2 text-sm flex items-center gap-1 ${getTextColor("muted")}`}>
                            🔒 Locked (complete previous days)
                          </span>
                        )}
                      </h4>
                      <div
                        style={{
                          display: "grid",
                          gridTemplateColumns: `repeat(${innerGridCols}, minmax(250px, 1fr))`,
                          gap: "1rem",
                          overflowX: "auto",
                          paddingBottom: "0.25rem",
                        }}
                      >
                        {day.cumulativeProjects.map((project, idx) => {
                          const isDone = completedCumulativeForDay.includes(idx);
                          const requirements = getProjectRequirements(project);
                          return (
                            <div
                              key={idx}
                              className={`p-4 rounded-lg border transition shadow-sm ${
                                bgTheme === "dark"
                                  ? "bg-gray-800 border-gray-700"
                                  : bgTheme === "sepia"
                                  ? "bg-amber-100 border-amber-300"
                                  : "bg-white border-gray-200"
                              } ${
                                cumulativeUnlocked
                                  ? bgTheme === "dark"
                                    ? "hover:border-purple-500"
                                    : "hover:border-purple-300"
                                  : "opacity-60"
                              }`}
                            >
                              <div className="flex items-start justify-between">
                                <div className={`font-semibold text-base mb-1 ${
                                  bgTheme === "dark" ? "text-purple-300" : "text-purple-600"
                                }`}>
                                  {idx + 1}. {project}
                                </div>
                                <button
                                  onClick={() =>
                                    setModalProject({
                                      day: day.day,
                                      projectName: project,
                                      description:
                                        "This is a cumulative project that combines concepts from previous days. Build it to challenge yourself!",
                                    })
                                  }
                                  className={`transition p-1 ${
                                    bgTheme === "dark" ? "text-gray-400 hover:text-purple-300" : "text-gray-500 hover:text-purple-600"
                                  }`}
                                  title="View details"
                                  aria-label="View project details"
                                >
                                  <span className="text-lg">🔍</span>
                                </button>
                              </div>
                              <p className={`text-sm ${getTextColor("muted")} mb-2`}>
                                Combines concepts from previous days. Click 🔍 for details.
                              </p>
                              <div className="flex flex-wrap gap-1 mt-1">
                                {requirements.map((req, i) => (
                                  <span
                                    key={i}
                                    className={`text-xs px-2 py-1 rounded-full ${
                                      bgTheme === "dark"
                                        ? "bg-gray-700 text-gray-300"
                                        : bgTheme === "sepia"
                                        ? "bg-amber-200 text-gray-700"
                                        : "bg-gray-200 text-gray-700"
                                    }`}
                                  >
                                    {req}
                                  </span>
                                ))}
                              </div>
                              {/* Checkbox for completion - only active if unlocked */}
                              <div className="flex items-center gap-2 mt-3">
                                {cumulativeUnlocked ? (
                                  <Checkbox
                                    checked={isDone}
                                    onChange={() => toggleCumulativeComplete(day.day, idx)}
                                    label={isDone ? "Completed" : "Mark as done"}
                                  />
                                ) : (
                                  <span className={`flex items-center gap-1 text-sm ${getTextColor("muted")}`}>
                                    🔒 Locked
                                  </span>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Quick action */}
                  {dayCompletedTasks.length === day.tasks.length && !isCompleted && (
                    <div className="flex justify-end mt-4">
                      <button
                        onClick={() => toggleDayComplete(day.day)}
                        className="px-4 py-2 text-base text-white transition bg-green-500 rounded-lg hover:bg-green-600"
                      >
                        Mark Day Complete
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Hint Modal */}
      {hintModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-70" onClick={() => setHintModal(null)}>
          <div className={`max-w-lg w-full rounded-xl shadow-xl overflow-hidden ${bgTheme === "dark" ? "bg-gray-800" : bgTheme === "sepia" ? "bg-amber-100" : "bg-white"}`} onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between p-5 border-b">
              <h3 className={`text-2xl font-semibold ${getTextColor("heading")}`}>💡 Hint: {hintModal.projectName}</h3>
              <button onClick={() => setHintModal(null)} className={`transition ${getTextColor("muted")} hover:${getTextColor("base")}`}>
                <XMarkIcon className="w-6 h-6" />
              </button>
            </div>
            <div className="p-5">
              <ol className="space-y-2 list-decimal list-inside">
                {hintModal.hints.map((hint, idx) => (
                  <li key={idx} className={getTextColor("base")}>{hint}</li>
                ))}
              </ol>
              {/* "আরও হিন্ট" অপশন (যদি ডিফল্ট হিন্ট দেখায় এবং আরও থাকতে পারে) */}
              {!hintModal.showAll && (
                <button
                  onClick={() => setHintModal({ ...hintModal, showAll: true, hints: getProjectHints(hintModal.projectName) })}
                  className="mt-4 text-blue-500 underline"
                >
                  আরও হিন্ট দেখুন
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Solution Modal */}
      {solutionModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-70" onClick={() => setSolutionModal(null)}>
          <div className={`max-w-2xl w-full rounded-xl shadow-xl overflow-hidden ${bgTheme === "dark" ? "bg-gray-800" : bgTheme === "sepia" ? "bg-amber-100" : "bg-white"}`} onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between p-5 border-b">
              <h3 className={`text-2xl font-semibold ${getTextColor("heading")}`}>🔍 Solution: {solutionModal.projectName}</h3>
              <button onClick={() => setSolutionModal(null)} className={`transition ${getTextColor("muted")} hover:${getTextColor("base")}`}>
                <XMarkIcon className="w-6 h-6" />
              </button>
            </div>
            <div className="p-5">
              <pre className={`p-3 rounded overflow-x-auto ${bgTheme === "dark" ? "bg-gray-900 text-green-300" : "bg-gray-100 text-gray-800"}`}>
                <code>{solutionModal.solution}</code>
              </pre>
              <p className={`text-sm mt-2 ${getTextColor("muted")}`}>উপরের কোড কপি করে নিজের এডিটরে পেস্ট করে রান করুন।</p>
            </div>
          </div>
        </div>
      )}

      {/* Debugging Guide Modal */}
      {showDebugModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-70"
          onClick={() => setShowDebugModal(false)}
        >
          <div
            className={`max-w-3xl w-full max-h-[80vh] overflow-y-auto rounded-xl shadow-xl ${
              bgTheme === "dark" ? "bg-gray-800" : bgTheme === "sepia" ? "bg-amber-100" : "bg-white"
            }`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 z-10 flex items-center justify-between p-5 border-b bg-inherit">
              <h3 className={`text-2xl font-semibold ${getTextColor("heading")}`}>
                🐞 Debugging Guide – Common JavaScript Errors
              </h3>
              <button
                onClick={() => setShowDebugModal(false)}
                className={`transition ${getTextColor("muted")} hover:${getTextColor("base")}`}
                aria-label="Close modal"
              >
                <XMarkIcon className="w-6 h-6" />
              </button>
            </div>
            <div className="p-5 space-y-4">
              {debugErrors.map((error, idx) => (
                <div
                  key={idx}
                  className={`p-4 rounded-lg border ${
                    bgTheme === "dark"
                      ? "bg-gray-700 border-gray-600"
                      : bgTheme === "sepia"
                      ? "bg-amber-50 border-amber-300"
                      : "bg-gray-50 border-gray-200"
                  }`}
                >
                  <h4 className={`text-lg font-bold mb-1 ${getTextColor("accent")}`}>{error.name}</h4>
                  <p className={`text-sm mb-2 ${getTextColor("base")}`}>
                    <span className="font-semibold">Description:</span> {error.description}
                  </p>
                  <p className={`text-sm mb-2 ${getTextColor("base")}`}>
                    <span className="font-semibold">Possible cause:</span> {error.cause}
                  </p>
                  <p className={`text-sm ${getTextColor("base")}`}>
                    <span className="font-semibold">Solution:</span> {error.solution}
                  </p>
                </div>
              ))}
            </div>
            <div className="flex justify-end p-5 border-t">
              <button
                onClick={() => setShowDebugModal(false)}
                className={`px-5 py-2 rounded-lg text-base transition ${
                  bgTheme === "dark"
                    ? "bg-gray-700 text-gray-200 hover:bg-gray-600"
                    : bgTheme === "sepia"
                    ? "bg-amber-200 text-gray-700 hover:bg-amber-300"
                    : "bg-gray-200 text-gray-700 hover:bg-gray-300"
                }`}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal for project details */}
      {modalProject && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-70"
          onClick={() => setModalProject(null)}
        >
          <div
            className={`max-w-2xl w-full rounded-xl shadow-xl overflow-hidden ${
              bgTheme === "dark" ? "bg-gray-800" : bgTheme === "sepia" ? "bg-amber-100" : "bg-white"
            }`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between p-5 border-b">
              <h3 className={`text-2xl font-semibold ${getTextColor("heading")}`}>
                Project Details
              </h3>
              <button
                onClick={() => setModalProject(null)}
                className={`transition ${getTextColor("muted")} hover:${getTextColor("base")}`}
                aria-label="Close modal"
              >
                <XMarkIcon className="w-6 h-6" />
              </button>
            </div>
            <div className="p-5">
              <p className={`text-lg font-medium mb-2 ${getTextColor("accent")}`}>
                Day {modalProject.day}: {modalProject.projectName}
              </p>
              <p className={`text-base ${getTextColor("base")}`}>
                {modalProject.description}
              </p>
              <div className="mt-3">
                <h4 className="mb-1 text-sm font-semibold">Required concepts:</h4>
                <div className="flex flex-wrap gap-1">
                  {getProjectRequirements(modalProject.projectName).map((req, i) => (
                    <span
                      key={i}
                      className={`text-xs px-2 py-1 rounded-full ${
                        bgTheme === "dark"
                          ? "bg-gray-700 text-gray-300"
                          : bgTheme === "sepia"
                          ? "bg-amber-200 text-gray-700"
                          : "bg-gray-200 text-gray-700"
                      }`}
                    >
                      {req}
                    </span>
                  ))}
                </div>
              </div>
            </div>
            <div className="flex justify-end p-5 border-t">
              <button
                onClick={() => setModalProject(null)}
                className={`px-5 py-2 rounded-lg text-base transition ${
                  bgTheme === "dark"
                    ? "bg-gray-700 text-gray-200 hover:bg-gray-600"
                    : bgTheme === "sepia"
                    ? "bg-amber-200 text-gray-700 hover:bg-amber-300"
                    : "bg-gray-200 text-gray-700 hover:bg-gray-300"
                }`}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal for task details */}
      {modalTask && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-70"
          onClick={() => setModalTask(null)}
        >
          <div
            className={`max-w-lg w-full rounded-xl shadow-xl overflow-hidden ${
              bgTheme === "dark" ? "bg-gray-800" : bgTheme === "sepia" ? "bg-amber-100" : "bg-white"
            }`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between p-5 border-b">
              <h3 className={`text-2xl font-semibold ${getTextColor("heading")}`}>
                Task Details
              </h3>
              <button
                onClick={() => setModalTask(null)}
                className={`transition ${getTextColor("muted")} hover:${getTextColor("base")}`}
                aria-label="Close modal"
              >
                <XMarkIcon className="w-6 h-6" />
              </button>
            </div>
            <div className="p-5">
              <p className={`text-lg font-medium mb-2 ${getTextColor("accent")}`}>
                Day {modalTask.day}: {modalTask.taskName}
              </p>
              <p className={`text-base ${getTextColor("base")}`}>
                {modalTask.description}
              </p>
            </div>
            <div className="flex justify-end p-5 border-t">
              <button
                onClick={() => setModalTask(null)}
                className={`px-5 py-2 rounded-lg text-base transition ${
                  bgTheme === "dark"
                    ? "bg-gray-700 text-gray-200 hover:bg-gray-600"
                    : bgTheme === "sepia"
                    ? "bg-amber-200 text-gray-700 hover:bg-amber-300"
                    : "bg-gray-200 text-gray-700 hover:bg-gray-300"
                }`}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Reset Buttons */}
      {(completedCount > 0 || Object.keys(deadlines).length > 0 || Object.keys(completedProjects).length > 0) && (
        <div className="mt-8 space-x-4 text-center">
          <button
            onClick={() => {
              if (window.confirm("Are you sure you want to reset all progress?")) {
                setCompletedDays([]);
                setCompletedTasks({});
                setCompletedProjects({});
                setCompletedCumulative({});
              }
            }}
            className={`px-6 py-3 rounded-lg text-base transition ${
              bgTheme === "dark"
                ? "bg-gray-700 text-gray-200 hover:bg-gray-600"
                : bgTheme === "sepia"
                ? "bg-amber-200 text-gray-700 hover:bg-amber-300"
                : "bg-gray-200 text-gray-700 hover:bg-gray-300"
            }`}
          >
            Reset All Progress
          </button>
          <button
            onClick={() => {
              if (window.confirm("Clear all deadlines?")) {
                setDeadlines({});
              }
            }}
            className={`px-6 py-3 rounded-lg text-base transition ${
              bgTheme === "dark"
                ? "bg-gray-700 text-gray-200 hover:bg-gray-600"
                : bgTheme === "sepia"
                ? "bg-amber-200 text-gray-700 hover:bg-amber-300"
                : "bg-gray-200 text-gray-700 hover:bg-gray-300"
            }`}
          >
            Clear All Deadlines
          </button>
        </div>
      )}
    </div>
  );
}