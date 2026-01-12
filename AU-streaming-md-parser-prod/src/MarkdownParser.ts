const blogpostMarkdown = `# control

*humans should focus on bigger problems*

## Setup

\`\`\`bash
git clone git@github.com:anysphere/control
\`\`\`

\`\`\`bash
./init.sh
\`\`\`

## Folder structure

**The most important folders are:**

1. \`vscode\`: this is our fork of vscode, as a submodule.
2. \`milvus\`: this is where our Rust server code lives.
3. \`schema\`: this is our Protobuf definitions for communication between the client and the server.

Each of the above folders should contain fairly comprehensive README files; please read them. If something is missing, or not working, please add it to the README!

Some less important folders:

1. \`release\`: this is a collection of scripts and guides for releasing various things.
2. \`infra\`: infrastructure definitions for the on-prem deployment.
3. \`third_party\`: where we keep our vendored third party dependencies.

## Miscellaneous things that may or may not be useful

##### Where to find rust-proto definitions

They are in a file called \`aiserver.v1.rs\`. It might not be clear where that file is. Run \`rg --files --no-ignore bazel-out | rg aiserver.v1.rs\` to find the file.

## Releasing

Within \`vscode/\`:

- Bump the version
- Then:

\`\`\`
git checkout build-todesktop
git merge main
git push origin build-todesktop
\`\`\`

- Wait for 14 minutes for gulp and ~30 minutes for todesktop
- Go to todesktop.com, test the build locally and hit release
`;

let currentContainer: HTMLElement | null = null; 
// Do not edit this method
function runStream() {
    currentContainer = document.getElementById('markdownContainer')!;

    // this randomly split the markdown into tokens between 2 and 20 characters long
    // simulates the behavior of an ml model thats giving you weirdly chunked tokens
    const tokens: string[] = [];
    let remainingMarkdown = blogpostMarkdown;
    while (remainingMarkdown.length > 0) {
        const tokenLength = Math.floor(Math.random() * 18) + 2;
        const token = remainingMarkdown.slice(0, tokenLength);
        tokens.push(token);
        remainingMarkdown = remainingMarkdown.slice(tokenLength);
    }

    const toCancel = setInterval(() => {
        const token = tokens.shift();
        if (token) {
            addToken(token);
        } else {
            clearInterval(toCancel);
        }
    }, 20);
}


/* 
Please edit the addToken method to support at least inline codeblocks and codeblocks. Feel free to add any other methods you need.
This starter code does token streaming with no styling right now. Your job is to write the parsing logic to make the styling work.

Note: don't be afraid of using globals for state. For this challenge, speed is preferred over cleanliness.
 */
let mode: "TEXT" | "INLINE_CODE" | "CODE_BLOCK" = "TEXT";
let backtickBuffer = "";
let currentCodeNode: HTMLElement | null = null;

function addToken(token: string) {
    if (!currentContainer) return;

    // combine leftover backticks with new token
    let text = backtickBuffer + token;
    backtickBuffer = "";

    let i = 0;

    while (i < text.length) {

        // ===== BACKTICK HANDLING =====
        if (text[i] === "`") {
            let count = 0;
            while (i + count < text.length && text[i + count] === "`") {
                count++;
            }

            // unfinished backticks → save for next token
            if (i + count > text.length) {
                backtickBuffer = text.slice(i);
                break;
            }

            // ===== CODE BLOCK (``` ) =====
            if (count >= 3) {
                i += 3;

                if (mode === "CODE_BLOCK") {
                    // close code block
                    mode = "TEXT";
                    currentCodeNode = null;
                } else {
                    // open code block immediately
                    mode = "CODE_BLOCK";
                    const pre = document.createElement("pre");
                    pre.style.background = "#f5f5f5";
                    pre.style.padding = "8px";
                    pre.style.borderRadius = "4px";
                    pre.style.whiteSpace = "pre-wrap";
                    currentContainer.appendChild(pre);
                    currentCodeNode = pre;
                }
                continue;
            }

            // ===== INLINE CODE (` ) =====
            if (count === 1) {
                i++;

                if (mode === "INLINE_CODE") {
                    mode = "TEXT";
                    currentCodeNode = null;
                } else if (mode === "TEXT") {
                    mode = "INLINE_CODE";
                    const code = document.createElement("code");
                    code.style.background = "#eee";
                    code.style.padding = "2px 4px";
                    code.style.borderRadius = "3px";
                    currentContainer.appendChild(code);
                    currentCodeNode = code;
                }
                continue;
            }

            appendText("`".repeat(count));
            i += count;
            continue;
        }

        // ===== NORMAL TEXT =====
        let start = i;
        while (i < text.length && text[i] !== "`") {
            i++;
        }

        appendText(text.slice(start, i));
    }

    function appendText(value: string) {
        if (!value) return;

        if (mode === "TEXT") {
            const span = document.createElement("span");
            span.innerText = value;
            currentContainer!.appendChild(span);
        } else if (currentCodeNode) {
            currentCodeNode.appendChild(document.createTextNode(value));
        }
    }
}
