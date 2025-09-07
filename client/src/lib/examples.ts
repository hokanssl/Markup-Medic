export const EXAMPLE_HTML = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Sample Page</title>
</head>
<body>
    <header>
        <h1>Welcome to My Website</h1>
        <nav>
            <ul>
                <li><a href="#home">Home</a></li>
                <li><a href="#about">About</a></li>
                <li><a href="#contact">Contact</a></li>
            </ul>
        </nav>
    </header>
    
    <main>
        <section id="home">
            <h2>Homepage</h2>
            <p>This is a sample paragraph with some text.</p>
            <img src="sample.jpg" alt="A sample image">
        </section>
        
        <section id="about">
            <h2>About Us</h2>
            <p>Learn more about our company and mission.</p>
        </section>
    </main>
    
    <footer>
        <p>&copy; 2023 My Website. All rights reserved.</p>
    </footer>
</body>
</html>`;

export const EXAMPLE_HTML_WITH_ERRORS = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>Sample Page with Errors</title>
</head>
<body>
    <h1>Welcome to my website</h1>
    <img src="photo.jpg">
    <p>This is a sample paragraph.</p>
    <div id="content">
        <p>Some content here.</p>
    </div>
    <div id="content">
        <p>Duplicate ID content.</p>
    </div>
</body>
</html>`;

export const EXAMPLE_CSS = `/* Reset and base styles */
* {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
}

body {
    font-family: 'Arial', sans-serif;
    line-height: 1.6;
    color: #333;
    background-color: #f4f4f4;
}

/* Header styles */
header {
    background-color: #2c3e50;
    color: white;
    padding: 1rem 0;
}

nav ul {
    list-style: none;
    display: flex;
    justify-content: center;
    gap: 2rem;
}

nav a {
    color: white;
    text-decoration: none;
    padding: 0.5rem 1rem;
    border-radius: 4px;
    transition: background-color 0.3s ease;
}

nav a:hover {
    background-color: rgba(255, 255, 255, 0.1);
}

/* Main content styles */
main {
    max-width: 1200px;
    margin: 2rem auto;
    padding: 0 1rem;
}

section {
    background: white;
    padding: 2rem;
    margin-bottom: 2rem;
    border-radius: 8px;
    box-shadow: 0 2px 5px rgba(0, 0, 0, 0.1);
}

h1, h2 {
    margin-bottom: 1rem;
    color: #2c3e50;
}

img {
    max-width: 100%;
    height: auto;
    border-radius: 4px;
}`;

export const EXAMPLE_CSS_WITH_ERRORS = `body {
    margin: 0;
    font-family: Arial, sans-serif;
    background-color: #f0f0f0;
    colour: #333;
}

.container {
    max-width: 1200px
    margin: 0 auto;
    padding: 20px;
}

h1 {
    font-size: 2rem;
    margin-bottom: 1rem;
    text-align: centre;
}

.invalid-property {
    some-invalid-prop: value;
}`;

export interface ExampleOption {
  label: string;
  html?: string;
  css?: string;
}

export const HTML_EXAMPLES: ExampleOption[] = [
  {
    label: "Valid HTML Example",
    html: EXAMPLE_HTML
  },
  {
    label: "HTML with Common Errors",
    html: EXAMPLE_HTML_WITH_ERRORS
  }
];

export const CSS_EXAMPLES: ExampleOption[] = [
  {
    label: "Valid CSS Example", 
    css: EXAMPLE_CSS
  },
  {
    label: "CSS with Common Errors",
    css: EXAMPLE_CSS_WITH_ERRORS
  }
];
