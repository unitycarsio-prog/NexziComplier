export const initialHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>Welcome to Nexzi</title>
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <header>
    <h1>🚀 Welcome to Nexzi</h1>
    <p>Your personal code launchpad!</p>
  </header>

  <main>
    <p>Start building your next project. This is your launchpad.</p>
  </main>

  <footer>
    &copy; 2025 Nexzi Ecosystem. All rights reserved.
  </footer>
  <script src="script.js"></script>
</body>
</html>`;

export const initialCss = `body {
  font-family: 'Segoe UI', sans-serif;
  background-color: #ffffff;
  color: #333;
  margin: 0;
  padding: 0;
  text-align: center;
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

header {
  padding: 2rem;
  background-color: #f8f9fa;
  border-bottom: 1px solid #dee2e6;
}

h1 {
  font-size: 3rem;
  margin-bottom: 0.5rem;
  color: #212529;
}

p {
  font-size: 1.2rem;
  color: #6c757d;
}

main {
  flex-grow: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1rem;
}

footer {
  padding: 1rem;
  font-size: 0.9rem;
  color: #6c757d;
  background-color: #f8f9fa;
  border-top: 1px solid #dee2e6;
}
`;

export const initialJs = `console.log("Welcome to the Live Code Editor!");
// Your JavaScript code goes here
`;