# Contributing to WebBotify

We love your input! We want to make contributing to WebBotify as easy and transparent as possible, whether it's:

- Reporting a bug
- Discussing the current state of the code
- Submitting a fix
- Proposing new features
- Becoming a maintainer

## Development Process

We use GitHub to host code, to track issues and feature requests, as well as accept pull requests.

### Pull Requests

1. Fork the repo and create your branch from `main`.
2. If you've added code that should be tested, add tests.
3. If you've changed APIs, update the documentation.
4. Ensure the test suite passes.
5. Make sure your code lints.
6. Issue that pull request!

### Development Setup

1. **Clone the repository**
   ```bash
   git clone https://github.com/your-username/webbotify.git
   cd webbotify
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env.local
   # Edit .env.local with your actual values
   ```

4. **Run the development server**
   ```bash
   npm run dev
   ```

5. **Open [http://localhost:3000](http://localhost:3000)**

### Code Style

- We use TypeScript for type safety
- We use ESLint for code linting
- We use Prettier for code formatting
- We follow the Airbnb JavaScript style guide

### Testing

- Write tests for new features
- Ensure all tests pass before submitting PR
- Add integration tests for API endpoints
- Test UI components with user interactions

### Commit Messages

Use clear and meaningful commit messages:

```
feat: add chatbot customization options
fix: resolve authentication session issues
docs: update API documentation
style: format code with prettier
refactor: simplify database queries
test: add unit tests for chat API
chore: update dependencies
```

## Any contributions you make will be under the MIT Software License

When you submit code changes, your submissions are understood to be under the same [MIT License](LICENSE) that covers the project.

## Report bugs using GitHub Issues

We use GitHub issues to track public bugs. Report a bug by [opening a new issue](https://github.com/your-username/webbotify/issues).

**Great Bug Reports** tend to have:

- A quick summary and/or background
- Steps to reproduce
  - Be specific!
  - Give sample code if you can
- What you expected would happen
- What actually happens
- Notes (possibly including why you think this might be happening, or stuff you tried that didn't work)

## Feature Requests

We'd love to hear your ideas for new features! Please [open an issue](https://github.com/your-username/webbotify/issues) with:

- Clear description of the feature
- Use cases and benefits
- Any implementation ideas
- Screenshots or mockups (if applicable)

## License

By contributing, you agree that your contributions will be licensed under the MIT License.

## Questions?

Don't hesitate to reach out if you have any questions about contributing!