# Code Documentation

Document the currently open/selected file following these rules. Use the provided groups as a logical guide: if a category has no elements, omit both the content and its header.

## 1. Clean Code & Dead Code Removal

Before reordering, perform a cleanup:

- **Remove Unused Imports:** Delete any import that is not being used in the code.
- **Remove Unused Variables/Methods:** Delete private properties, variables, or methods that are never called or accessed.
- **Preserve Logic:** Do not alter the functional behavior of the code.

## 2. Reorder Imports

Group imports with comment headers (using the `// Name` format) and sort alphabetically by module path within each group. Named imports within a statement must also be sorted alphabetically.

**Logical order of groups (if applicable):**

1. `// Angular`
2. `// Ionic` (if applicable)
3. `// NgRX` / `// RxJS`
4. `// PrimeNG` / Third-party UI libraries
6. `// App` (Internal paths like `@app/*`)
7. `// Interfaces` / `// Types`
8. `// Components` (Relative paths)

## 3. Class Structure & Decorators

For the `@Component` decorator, organize the `imports` array following the same logical grouping and order used in the file imports section.

Within the class, organize members in this order, using the decorative comment blocks for major sections:

1. **Injections:** Grouped by origin (Angular, NgRX, Services) using single-line comments (e.g., `// Angular`).
2. **View Queries:**
   ```ts
   // ---------------------------------------- //
   // Views                                   //
   // ---------------------------------------- //
   @ViewChild... @ViewChildren...
   Definitions: Enums, Constants, or Template Contexts.
   ```

State & Variables: Public and private properties, including Signals and Observables.

Selectors: Store selectors or derived state.

## 4. Method Organization
   Divide methods into these specific sections with decorative headers. Within each section, sort methods alphabetically (ignoring the # or private prefix).

TypeScript
// ---------------------------------------- //
// Angular Life Cycle //
// ---------------------------------------- //
// ngOnInit, ngAfterViewInit, ngOnDestroy...

If applicable:
// ---------------------------------------- //
// Ionic Life Cycle //
// ---------------------------------------- //
// ngOnInit, ngAfterViewInit, ngOnDestroy...

// ---------------------------------------- //
// Public methods//
// ---------------------------------------- //
// All public methods

// ---------------------------------------- //
// Private methods //
// ---------------------------------------- //
// All private methods (including #private) 

## 5. Format
Apply Prettier formatting:

2-space indentation.

Single quotes ' ' for strings (consistent with reference).

Trailing commas in multi-line structures.

Semicolons at end of statements.

Print width of 80 characters.

Ensure JSDoc comments are preserved for complex methods and a few descriptions for the simple ones, including functions like ngOnInit.
Minimum JSDoc:

/**
   * Initializes the component.
   */
  ngOnInit(): void
  
/**
   * Gets a menu item with its state.
   *
   * @param sectionProgress Reading progress of the section.
   * @param basicInfoUiState Loading state of the basic information section.
   * @returns Menu item with the section state.
   */
  #getSideMenuItemState(
    sectionProgress: number,
    basicInfoUiState: UIState
  ): SideMenuItem
