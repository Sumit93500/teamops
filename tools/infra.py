import re

# POLISH-2 (D): what may be run once more: the browser or the page never came up. A failed check (a FAIL line) is never run again, nor is a wait for something on the page.
INFRA = re.compile(r"page\.(goto|reload)[^\n]*Timeout|browserType\.launch|browser\.newContext[^\n]*Timeout|Target (page, context or browser|closed)|Target page, context or browser has been closed|net::ERR_(CONNECTION|EMPTY_RESPONSE|NETWORK|ABORTED)|EADDRINUSE|ECONNREFUSED|ECONNRESET")
def infra(text):
    return not re.search(r"^FAIL", text, re.M) and bool(INFRA.search("\n".join(text.strip().splitlines()[-60:])))