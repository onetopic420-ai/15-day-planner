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
    // Day 1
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

    // Day 2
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

    // Day 3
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

    // Day 4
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

    // Day 5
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

    // Day 6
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

    // Day 7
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

    // Day 8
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

    // Day 9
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

    // Day 10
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

// ---------- 10‑day roadmap data with detailed tasks ----------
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
    ],
    cumulativeProjects: [
      "Build a simple profile card using variables (name, age, hobby)",
      "Create a program that swaps two variables without a temporary variable",
      "Make a 'seconds to hours:minutes:seconds' converter",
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
    ],
    cumulativeProjects: [
      "Build a calculator that uses both arithmetic and logical operators (e.g., check if a number is between 1 and 100 and even)",
      "Create a simple login system that checks username and password using comparison operators",
      "Write a program to determine if a year is a leap year and also a century year",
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
    ],
    cumulativeProjects: [
      "Combine loops and conditionals to print a FizzBuzz pattern but only for numbers that are prime",
      "Create a number guessing game with limited attempts and difficulty levels",
      "Write a program to print a diamond pattern using stars",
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
    ],
    cumulativeProjects: [
      "Create a function library (module) for all previous day projects",
      "Write a recursive function to solve Tower of Hanoi",
      "Build a memoized Fibonacci function",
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
    ],
    cumulativeProjects: [
      "Implement a simple spreadsheet-like sum using reduce",
      "Create a function that takes an array of objects and groups them by a property",
      "Build a queue and stack using array methods",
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
    ],
    cumulativeProjects: [
      "Create a nested object representing a company (departments, employees) and write functions to add/remove employees",
      "Build a simple JSON database using objects and arrays",
      "Implement a deep merge function for objects",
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
    ],
    cumulativeProjects: [
      "Build a todo list with drag-and-drop reordering (using previous array methods and DOM)",
      "Create a dynamic table from an array of objects (Day 5 + DOM)",
      "Make a simple game (like tic-tac-toe) using DOM events",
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
    ],
    cumulativeProjects: [
      "Refactor the todo list from Day 7 to use modules and localStorage",
      "Use destructuring to simplify function parameters in a complex object",
      "Create a promise-based delay function and use it in an async game loop",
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
    ],
    cumulativeProjects: [
      "Create a weather app that fetches data from an API and displays it (use previous DOM skills)",
      "Implement a simple REST client with async/await and error handling",
      "Build a real-time search with debounce (combine with Day 7)",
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
    ],
    cumulativeProjects: [
      "Build a complete kanban board (like Trello) using all concepts (drag-drop, localStorage, events)",
      "Create a browser-based code editor with syntax highlighting (optional challenge)",
      "Make a multiplayer game using WebSockets (if you're feeling adventurous)",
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
  const [fontSize, setFontSize] = useState("text-lg");
  const [bgTheme, setBgTheme] = useState(() => {
    // Default to dark, but load from localStorage if available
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
          // Slightly lighter than before for better readability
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
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-4">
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
            <li>Click on a day to see its tasks and 10 practice projects.</li>
            <li>
              <span className="font-bold">Check the box</span> next to each task to mark it as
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
            <li>Your progress and deadlines are saved automatically.</li>
            <li>
              Use the A A A buttons to adjust text size. Use Days/Inside buttons to change columns.
              Choose a theme.
            </li>
          </ul>
        </div>

        {/* Progress Bar */}
        <div className={`p-4 rounded-lg shadow-sm ${getBgColor("card")}`}>
          <div className="flex justify-between items-center mb-2">
            <span className={`text-base font-medium ${getTextColor("base")}`}>
              Total Progress: {completedCount}/{totalDays} Days Completed
            </span>
            <span className="text-base font-medium text-blue-600">
              {Math.round(progressPercentage)}%
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-3">
            <div
              className="bg-gradient-to-r from-blue-400 to-blue-600 h-3 rounded-full transition-all duration-500"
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
                  <div className="flex items-center gap-2 flex-wrap">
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
                      <span className="inline-flex items-center gap-1 bg-green-100 text-green-700 text-sm px-2 py-1 rounded-full">
                        <CheckCircleSolid className="w-4 h-4" /> Done
                      </span>
                    )}
                    {!isCompleted && allTasksDone && (
                      <span className="inline-flex items-center gap-1 bg-yellow-100 text-yellow-700 text-sm px-2 py-1 rounded-full">
                        <CheckCircleSolid className="w-4 h-4" /> All Tasks Done
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-4 mt-2 flex-wrap">
                    <p className={`${getSmallTextSize()} ${getTextColor("muted")} flex items-center gap-1`}>
                      <span>⏱️</span> {day.time}
                    </p>
                    <p className={`${getSmallTextSize()} ${getTextColor("muted")}`}>
                      Tasks: {dayCompletedTasks.length}/{day.tasks.length}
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
                      className="opacity-0 absolute inset-0 w-full h-full pointer-events-none"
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
                            <div className="flex justify-between items-start">
                              <div className={`font-semibold text-base mb-1 ${getTextColor("accent")}`}>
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
                                className={`transition p-1 ${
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
                          </div>
                        );
                      })}
                    </div>
                  </div>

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
                              <div className="flex justify-between items-start">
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
                              <div className="mt-3 flex items-center gap-2">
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
                    <div className="mt-4 flex justify-end">
                      <button
                        onClick={() => toggleDayComplete(day.day)}
                        className="bg-green-500 hover:bg-green-600 text-white text-base px-4 py-2 rounded-lg transition"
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

      {/* Modal for project details */}
      {modalProject && (
        <div
          className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50 p-4"
          onClick={() => setModalProject(null)}
        >
          <div
            className={`max-w-2xl w-full rounded-xl shadow-xl overflow-hidden ${
              bgTheme === "dark" ? "bg-gray-800" : bgTheme === "sepia" ? "bg-amber-100" : "bg-white"
            }`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-center p-5 border-b">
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
                <h4 className="text-sm font-semibold mb-1">Required concepts:</h4>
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
            <div className="p-5 border-t flex justify-end">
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
          className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50 p-4"
          onClick={() => setModalTask(null)}
        >
          <div
            className={`max-w-lg w-full rounded-xl shadow-xl overflow-hidden ${
              bgTheme === "dark" ? "bg-gray-800" : bgTheme === "sepia" ? "bg-amber-100" : "bg-white"
            }`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-center p-5 border-b">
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
            <div className="p-5 border-t flex justify-end">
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
      {(completedCount > 0 || Object.keys(deadlines).length > 0) && (
        <div className="mt-8 text-center space-x-4">
          <button
            onClick={() => {
              if (window.confirm("Are you sure you want to reset all progress?")) {
                setCompletedDays([]);
                setCompletedTasks({});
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