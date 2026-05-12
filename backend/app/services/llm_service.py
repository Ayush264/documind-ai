from openai import OpenAI
from dotenv import load_dotenv
import os

load_dotenv()

OPENROUTER_API_KEY = os.getenv("OPENROUTER_API_KEY")

client = OpenAI(
    base_url="https://openrouter.ai/api/v1",
    api_key=OPENROUTER_API_KEY,
)


from openai import OpenAI
from dotenv import load_dotenv
import os

load_dotenv()

OPENROUTER_API_KEY = os.getenv(
    "OPENROUTER_API_KEY"
)

client = OpenAI(
    base_url="https://openrouter.ai/api/v1",
    api_key=OPENROUTER_API_KEY,
)


def ask_llm(context, question):

    try:

        prompt = f"""
You are an intelligent AI document assistant.

Use ONLY the provided document context.

The uploaded content may contain:
- resumes
- research papers
- legal documents
- reports
- emails
- academic files

Your job:
- answer accurately from context
- infer document type if possible
- summarize when asked
- explain clearly

If information is partially available, answer with best reasoning from context.

If answer truly does not exist, say:
"I could not find that information in the uploaded document."

================ DOCUMENT CONTEXT ================

{context}

================ USER QUESTION ================

{question}

=================================================
"""

        completion = client.chat.completions.create(
            model="openai/gpt-4o-mini",
            messages=[
                {
                    "role": "user",
                    "content": prompt
                }
            ]
        )

        return completion.choices[0].message.content

    except Exception as e:

        print("OPENROUTER ERROR:", str(e))

        return str(e)