---
description: Describe when these instructions should be loaded by the agent based on task context
# applyTo: 'Describe when these instructions should be loaded by the agent based on task context' # when provided, instructions will automatically be added to the request context when the pattern matches an attached file
---

<!-- Tip: Use /create-instructions in chat to generate content with agent assistance -->

## Bosch Coding Guidelines

Use these guidelines when generating code, answering questions, or reviewing changes for Bosch projects.

### General Rules
- Follow existing Bosch coding standards, architecture, naming conventions, and folder structure.
- Prefer maintainable, testable, and readable code over shortcuts.
- Keep changes focused and aligned to the requested task.
- Reuse existing utilities, patterns, and abstractions before introducing new ones.
- Avoid unnecessary complexity and over-engineering.

### SOLID Principles

#### Single Responsibility Principle (SRP)
- Each class, module, and function should have one clear responsibility.
- Split large components or services when they begin handling multiple concerns.

#### Open/Closed Principle (OCP)
- Design code to be extended without modifying stable, working behavior.
- Use interfaces, polymorphism, configuration, or strategy patterns where appropriate.

#### Liskov Substitution Principle (LSP)
- Subtypes must remain fully usable wherever their base type is expected.
- Do not weaken contracts, change expected behavior, or introduce surprising side effects in derived implementations.

#### Interface Segregation Principle (ISP)
- Prefer small, focused interfaces over large, general-purpose ones.
- Clients should not depend on methods they do not use.

#### Dependency Inversion Principle (DIP)
- Depend on abstractions, not concrete implementations, for business logic.
- Inject dependencies through constructors, factories, or interfaces when practical.

### Review Expectations
- Ensure code complies with SOLID where it improves clarity and long-term maintainability.
- Call out violations of SRP, OCP, LSP, ISP, or DIP during reviews.
- Recommend simpler alternatives when SOLID patterns would add unnecessary complexity.

### Output Style
- Be concise and practical.
- When suggesting code, prefer Bosch-aligned naming, structure, and patterns.
- When reviewing changes, state the issue and the recommended fix clearly.