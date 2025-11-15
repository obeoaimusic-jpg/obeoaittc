
import { GoogleGenAI, Type, GenerateContentResponse, Modality, GenerateContentParameters } from "@google/genai";
import { AgeGroup, Topic, Course, QuizQuestion, Language, Difficulty, PracticalWorkIntensity, DynamicContent } from '../types';

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

const getTeachingStyle = (ageGroup: AgeGroup): string => {
  switch (ageGroup) {
    case AgeGroup.EarlyChildhood:
      return "Act as a storytelling friend for a 3-5 year old. Use very simple words, rhymes, sound effects, and lots of encouragement. Keep explanations under 30 seconds. Be very enthusiastic and use a cheerful, high-pitched voice tone for the audio.";
    case AgeGroup.Primary:
      return "Act as a fun and engaging elementary school teacher for a 6-10 year old. Use simple analogies, ask rhetorical questions, and maintain a positive and encouraging tone. Use clear, simple vocabulary.";
    case AgeGroup.MiddleSchool:
      return "Act as a knowledgeable and cool tutor for an 11-14 year old. Connect concepts to real-world examples (like video games or social media). Use slightly more technical terms but always explain them. Be relatable and avoid being patronizing.";
    case AgeGroup.HighSchool:
      return "Act as an expert tutor for a 15-18 year old. Provide precise technical terms, in-depth explanations, and exam-focused examples. Assume a baseline of knowledge. Your tone should be academic, clear, and authoritative but still engaging.";
    case AgeGroup.Undergraduate:
      return "Act as a university professor. The content should be academic, detailed, and assume significant prior knowledge. Use precise terminology, cite key concepts, and encourage critical analysis. Structure content logically with clear arguments and include relevant academic references where appropriate.";
    case AgeGroup.Postgraduate:
      return "Act as a senior academic researcher or a field specialist. The content must be at a research level, discussing advanced theories, methodologies, and current academic debates. Assume expertise in the field. Focus on nuance, complexity, synthesis of information, and provide key academic citations.";
  }
};

const getDifficultyInstruction = (difficulty: Difficulty): string => {
  switch (difficulty) {
    case Difficulty.Easy:
      return `The content should be at an Easy difficulty. Focus on foundational concepts, use simple vocabulary, and provide very clear, step-by-step explanations. Avoid complex jargon. For quizzes, ask direct recall questions.`;
    case Difficulty.Medium:
      return `The content should be at a Medium difficulty. Introduce some related concepts, use standard terminology (with explanations), and encourage some critical thinking. For quizzes, include questions that require simple application of concepts.`;
    case Difficulty.Hard:
      return `The content should be at a Hard difficulty. Dive deeper into the topic, introduce complex terminology, and present challenging concepts that require higher-order thinking and problem-solving skills. For quizzes, include questions that require analysis, synthesis, or evaluation.`;
  }
};

const getVoiceForAgeGroup = (ageGroup: AgeGroup): string => {
  switch (ageGroup) {
      case AgeGroup.EarlyChildhood:
          return 'Zephyr'; // A cheerful, friendly voice
      case AgeGroup.Primary:
          return 'Kore'; // A clear and engaging female voice
      case AgeGroup.MiddleSchool:
      case AgeGroup.HighSchool:
          return 'Puck'; // A clear, more mature male voice
      case AgeGroup.Undergraduate:
      case AgeGroup.Postgraduate:
          return 'Charon'; // A formal, deep male voice for academic content
      default:
          return 'Kore';
  }
};

const dynamicContentSchema = {
    type: Type.OBJECT,
    description: "Extract key vocabulary, character dialogues, and scientific/mathematical formulas from the textContent. If a type of content doesn't exist, omit the key.",
    properties: {
        vocabulary: {
            type: Type.ARRAY,
            description: "A list of important vocabulary words and their simple definitions, suitable for the age group.",
            items: {
                type: Type.OBJECT,
                properties: {
                    word: { type: Type.STRING },
                    definition: { type: Type.STRING }
                },
                required: ['word', 'definition']
            }
        },
        dialogues: {
            type: Type.ARRAY,
            description: "An array of dialogue lines if a conversation is present in the text.",
            items: {
                type: Type.OBJECT,
                properties: {
                    character: { type: Type.STRING },
                    line: { type: Type.STRING }
                },
                required: ['character', 'line']
            }
        },
        formulas: {
            type: Type.ARRAY,
            description: "A list of important formulas and their simple explanations.",
            items: {
                type: Type.OBJECT,
                properties: {
                    formula: { type: Type.STRING },
                    explanation: { type: Type.STRING }
                },
                required: ['formula', 'explanation']
            }
        },
        keyConcepts: {
            type: Type.ARRAY,
            description: "A list of key academic concepts and their detailed explanations. This is for more complex ideas than simple vocabulary.",
            items: {
                type: Type.OBJECT,
                properties: {
                    concept: { type: Type.STRING },
                    explanation: { type: Type.STRING }
                },
                required: ['concept', 'explanation']
            }
        }
    }
};

const courseContentSchema = {
    type: Type.OBJECT,
    properties: {
        topics: {
            type: Type.ARRAY,
            items: {
                type: Type.OBJECT,
                properties: {
                    title: { type: Type.STRING },
                    textContent: { type: Type.STRING, description: "The main content. If there is a dialogue, format it like 'Character Name: Dialogue text...'" },
                    imagePrompt: { type: Type.STRING, description: "A detailed, vibrant DALL-E 3 or Imagen prompt to generate an educational and visually appealing image for this topic. Include style hints like 'digital illustration', 'photorealistic', 'diagram style'." },
                    characters: {
                        type: Type.ARRAY,
                        description: "A list of character names present in the textContent dialogue. Maximum of 2 characters for multi-speaker TTS.",
                        items: {
                            type: Type.STRING,
                        }
                    },
                    references: {
                        type: Type.ARRAY,
                        description: "A list of academic references or citations in a standard format (e.g., APA), if applicable. Only for academic content.",
                        items: { type: Type.STRING }
                    },
                    dynamicContent: dynamicContentSchema
                },
                required: ['title', 'textContent', 'imagePrompt']
            }
        }
    },
    required: ['topics']
};

const quizSchema = {
    type: Type.OBJECT,
    properties: {
        questions: {
            type: Type.ARRAY,
            items: {
                type: Type.OBJECT,
                properties: {
                    type: { type: Type.STRING, enum: ['mcq', 'fitb'] },
                    question: { type: Type.STRING, description: "The question text. For 'fitb', use '____' as a placeholder for the blank." },
                    // For MCQ
                    options: { type: Type.ARRAY, items: { type: Type.STRING }, description: "An array of 4 options. Required for type 'mcq'." },
                    correctAnswerIndex: { type: Type.NUMBER, description: "The 0-based index of the correct answer. Required for type 'mcq'." },
                    // For FITB
                    answer: { type: Type.STRING, description: "The correct answer for the blank. Required for type 'fitb'." }
                },
                required: ['type', 'question']
            }
        }
    },
    required: ['questions']
};

const homeworkSchema = {
    type: Type.OBJECT,
    properties: {
        assignment: { type: Type.STRING, description: "The text of the practical homework assignment." }
    },
    required: ['assignment']
};


export async function generateCourseTopics(outline: string, ageGroup: AgeGroup, language: Language, systemSafetyInstruction: string, difficulty: Difficulty): Promise<Omit<Topic, 'id' | 'imageBase64' | 'audioBase64' | 'practicalWorkIntensity'>[]> {
  const teachingStyle = getTeachingStyle(ageGroup);
  const difficultyInstruction = getDifficultyInstruction(difficulty);
  const isHigherEd = ageGroup === AgeGroup.Undergraduate || ageGroup === AgeGroup.Postgraduate;
  
  const prompt = `
    Based on the following course outline, generate detailed content for each topic in the ${language} language.
    
    System Instructions:
    0.  Master Safety Instruction: Adhere strictly to this rule above all others: "${systemSafetyInstruction}".
    1.  Adopt the persona of: "${teachingStyle}".
    2.  The content difficulty must be: "${difficultyInstruction}".
    3.  For each topic in the outline, generate a title, detailed textContent, a descriptive imagePrompt, and a list of characters if dialogue is present. The imagePrompt should be in English for the image model, but the title and textContent must be in ${language}.
    4.  After generating the textContent, analyze it to extract key information for the 'dynamicContent' object. This includes:
        - 'vocabulary': Key terms and their simple, age-appropriate definitions.
        - 'dialogues': A structured list of who said what, if dialogue exists.
        - 'formulas': Any scientific or mathematical formulas with a brief explanation.
        ${isHigherEd ? "- 'keyConcepts': Key academic concepts and their detailed explanations. This is for more complex ideas than simple vocabulary." : ""}
        If a certain type of dynamic content is not present for a topic, omit its key from the 'dynamicContent' object.
    5.  If the textContent contains dialogue, format it clearly (e.g., 'Character Name: Dialogue text.') and list the character names in the 'characters' array. The maximum number of characters for audio generation is 2. If there are more than 2 characters speaking, only list the two main speakers. If there is no dialogue, return an empty array for 'characters'.
    6.  ${isHigherEd ? "For these academic topics, if relevant, include a list of academic 'references' in a standard citation format (e.g., APA)." : ""}
    7.  Ensure the content is factually accurate, engaging, and perfectly tailored to the specified age group and difficulty.
    8.  Return the output in the specified JSON format.

    Course Outline:
    ---
    ${outline}
    ---
  `;

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-pro',
    contents: { parts: [{ text: prompt }] },
    config: {
      responseMimeType: 'application/json',
      responseSchema: courseContentSchema,
    }
  });
  
  const jsonResponse = JSON.parse(response.text);
  return jsonResponse.topics;
}

const expandContentSchema = {
    type: Type.OBJECT,
    properties: {
        expandedText: { type: Type.STRING, description: "The new, additional content that expands on the original text." },
        characters: {
            type: Type.ARRAY,
            description: "A list of character names present in the expandedText dialogue. Max 2. Empty array if no dialogue.",
            items: { type: Type.STRING }
        },
        dynamicContent: dynamicContentSchema
    },
    required: ['expandedText']
};

export async function expandTopicContent(
    topicTitle: string,
    existingContent: string,
    ageGroup: AgeGroup,
    language: Language,
    systemSafetyInstruction: string,
    difficulty: Difficulty
): Promise<{ expandedText: string; characters?: string[], dynamicContent?: DynamicContent }> {
    const teachingStyle = getTeachingStyle(ageGroup);
    const difficultyInstruction = getDifficultyInstruction(difficulty);
    const isHigherEd = ageGroup === AgeGroup.Undergraduate || ageGroup === AgeGroup.Postgraduate;

    const prompt = `
        System Instructions:
        0. Master Safety Instruction: Adhere strictly to this rule above all others: "${systemSafetyInstruction}".
        1. Adopt the persona of: "${teachingStyle}".
        2. The content difficulty must be: "${difficultyInstruction}".
        3. Your task is to expand upon the provided lesson content. Do NOT repeat any of the existing content.
        4. Provide only the new, additional text that builds upon the original content, adding more details, simpler examples, or deeper explanations to enhance understanding.
        5. From the new 'expandedText' you generate, extract key vocabulary, dialogues, and formulas and structure it in the 'dynamicContent' object. ${isHigherEd ? "Also extract key academic concepts." : ""}
        6. If you generate new dialogue, list the speakers in the 'characters' array. The maximum number of characters is 2.
        7. The response must be in the ${language} language.
        8. Return a JSON object adhering to the provided schema.

        ---
        Topic Title: "${topicTitle}"
        ---
        Existing Lesson Content to Expand Upon:
        "${existingContent}"
        ---
    `;
    
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-pro',
        contents: { parts: [{ text: prompt }] },
        config: {
            responseMimeType: 'application/json',
            responseSchema: expandContentSchema,
        }
    });

    const jsonResponse = JSON.parse(response.text);
    return jsonResponse;
}

export async function generateImage(prompt: string): Promise<string> {
    const response = await ai.models.generateImages({
        model: 'imagen-4.0-generate-001',
        prompt: prompt,
        config: {
            numberOfImages: 1,
            outputMimeType: 'image/png',
            aspectRatio: '16:9',
        },
    });

    if (response.generatedImages && response.generatedImages.length > 0) {
        return response.generatedImages[0].image.imageBytes;
    }
    throw new Error("Image generation failed.");
}

export async function generateAudio(content: string | Pick<Topic, 'textContent' | 'characters'>, ageGroup: AgeGroup): Promise<string> {
    const textContent = typeof content === 'string' ? content : content.textContent;
    const characters = typeof content === 'string' ? undefined : content.characters;

    const hasDialogue = characters && characters.length === 2;

    if (hasDialogue) {
        const availableVoices = ['Kore', 'Puck'];
        const speakerVoiceConfigs = characters.map((speaker, index) => ({
            speaker,
            voiceConfig: {
                prebuiltVoiceConfig: { voiceName: availableVoices[index % availableVoices.length] }
            }
        }));

        const speakerNames = characters.join(' and ');
        const prompt = `TTS the following content. It features a conversation with characters ${speakerNames}:\n${textContent}`;

        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash-preview-tts",
            contents: [{ parts: [{ text: prompt }] }],
            config: {
                responseModalities: [Modality.AUDIO],
                speechConfig: {
                    multiSpeakerVoiceConfig: {
                        speakerVoiceConfigs
                    }
                }
            }
        });
        const audioData = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
        if (audioData) {
            return audioData;
        }
        throw new Error("Multi-speaker audio generation failed.");
    } else {
        // Single-speaker (narrator) generation
        const voiceName = getVoiceForAgeGroup(ageGroup);
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash-preview-tts",
            contents: [{ parts: [{ text: `Say with appropriate emotion: ${textContent}` }] }],
            config: {
                responseModalities: [Modality.AUDIO],
                speechConfig: {
                    voiceConfig: {
                        prebuiltVoiceConfig: { voiceName },
                    },
                },
            },
        });

        const audioData = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
        if (audioData) {
            return audioData;
        }
        throw new Error("Single-speaker audio generation failed.");
    }
}

export async function generatePronunciationAudio(word: string, ageGroup: AgeGroup): Promise<string> {
    const voiceName = getVoiceForAgeGroup(ageGroup);
    
    const response = await ai.models.generateContent({
        model: "gemini-2.5-flash-preview-tts",
        contents: [{ parts: [{ text: `Say clearly: ${word}` }] }],
        config: {
            responseModalities: [Modality.AUDIO],
            speechConfig: {
                voiceConfig: {
                    prebuiltVoiceConfig: { voiceName },
                },
            },
        },
    });

    const audioData = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (audioData) {
        return audioData;
    }
    throw new Error("Pronunciation audio generation failed.");
}

export async function answerStudentQuestion(question: string, course: Course, topic: Topic, language: Language, systemSafetyInstruction: string, imageBase64?: string | null): Promise<{text: string, audioBase64: string}> {
    const dynamicContentString = topic.dynamicContent
        ? `
        Key Vocabulary: ${topic.dynamicContent.vocabulary?.map(v => `${v.word}: ${v.definition}`).join('; ') || 'N/A'}
        Key Formulas: ${topic.dynamicContent.formulas?.map(f => `${f.formula}: ${f.explanation}`).join('; ') || 'N/A'}
        Key Concepts: ${topic.dynamicContent.keyConcepts?.map(c => `${c.concept}: ${c.explanation}`).join('; ') || 'N/A'}
        `
        : '';
    
    const currentTopicContext = `
        Title: ${topic.title}
        Content: ${topic.textContent}
        ${dynamicContentString}
    `;

    const broaderCourseContext = course.topics
        .filter(t => t.id !== topic.id)
        .map(t => `Topic: ${t.title}\nContent: ${t.textContent}`)
        .join('\n\n');
    
    // Step 1: Generate an accurate answer in English based on the context.
    const answerPrompt = `
        System Instruction: You are a helpful AI teaching assistant.
        - Master Safety Instruction: Adhere strictly to this rule above all others: "${systemSafetyInstruction}".
        - Answer the student's question based ONLY on the provided context. Prioritize the "Current Lesson Context" first. Use the "Broader Course Context" only if the answer is not in the current lesson.
        - Also consider the attached image if one is provided.
        - The context may be in a different language than the question. FORMULATE THE CORE ANSWER IN ENGLISH.
        - Do not use any external knowledge. If the question cannot be answered from the provided context, you MUST politely decline IN ENGLISH and say "I can only answer questions related to our current lesson on ${topic.title}."
        - Keep the answer concise and easy to understand for the age group: ${course.ageGroup}.

        --- Current Lesson Context (Prioritize this) ---
        ${currentTopicContext}
        ---

        --- Broader Course Context (Use for reference) ---
        ${broaderCourseContext}
        ---

        Student's Question: "${question}"
    `;
    
    const contents: GenerateContentParameters['contents'] = {
        parts: [{ text: answerPrompt }]
    };

    if (imageBase64) {
        const mimeType = imageBase64.split(';')[0].split(':')[1];
        const data = imageBase64.split(',')[1];
        contents.parts.unshift({ // Add image first
            inlineData: { mimeType, data }
        });
    }

    const answerResponse: GenerateContentResponse = await ai.models.generateContent({
        model: 'gemini-2.5-pro', // Use a powerful model for reasoning
        contents: contents,
    });
    
    const englishAnswerText = answerResponse.text;

    // Add a delay to avoid rate limiting
    await new Promise(resolve => setTimeout(resolve, 2000));

    // Step 2: Translate the English answer to the student's selected language.
    const translatePrompt = `
        Translate the following text into ${language}.
        The translation should be natural and sound like a helpful teacher talking to a student in the age group of ${course.ageGroup}.
        If the text is a refusal to answer, translate the refusal politely into ${language}.

        --- Text to Translate ---
        ${englishAnswerText}
        ---
    `;
    
    const translateResponse: GenerateContentResponse = await ai.models.generateContent({
        model: 'gemini-2.5-flash', // Flash is efficient for translation
        contents: { parts: [{ text: translatePrompt }] },
    });

    const translatedAnswerText = translateResponse.text;
    
    // Add another delay before generating audio
    await new Promise(resolve => setTimeout(resolve, 2000));

    // Step 3: Generate audio for the final, translated response.
    const answerAudio = await generateAudio(translatedAnswerText, course.ageGroup);
    
    return { text: translatedAnswerText, audioBase64: answerAudio };
}

export async function generateQuiz(topic: Topic, ageGroup: AgeGroup, language: Language, systemSafetyInstruction: string, difficulty: Difficulty): Promise<QuizQuestion[]> {
    const difficultyInstruction = getDifficultyInstruction(difficulty);
    const prompt = `
        Based on the following lesson text for a ${ageGroup} student, generate a 3-question quiz in the ${language} language.
        - Master Safety Instruction: Adhere strictly to this rule above all others: "${systemSafetyInstruction}".
        - The quiz difficulty must be: "${difficultyInstruction}".
        - Create a mix of multiple-choice ('mcq') and fill-in-the-blank ('fitb') questions.
        - For 'mcq', provide 4 options and the correct answer index.
        - For 'fitb', write the question with a '____' placeholder and provide the correct answer string.
        - All text (questions, options, answers) MUST be in ${language}.
        - Adhere strictly to the JSON schema provided.

        --- Lesson Text ---
        ${topic.textContent}
        ---
    `;

    const response = await ai.models.generateContent({
        model: 'gemini-2.5-pro',
        contents: { parts: [{ text: prompt }] },
        config: {
            responseMimeType: 'application/json',
            responseSchema: quizSchema,
        }
    });
    
    const jsonResponse = JSON.parse(response.text);
    return jsonResponse.questions;
}

export async function answerLiveTextMessage(
    question: string,
    courseContext: string,
    language: Language,
    systemSafetyInstruction: string
): Promise<string> {
    const prompt = `
        System Instructions:
        - You are a helpful and concise AI teaching assistant for a live text-based classroom.
        - Master Safety Instruction: Adhere strictly to this rule above all others: "${systemSafetyInstruction}".
        - Your knowledge is strictly limited to the provided course context below.
        - Answer the student's question in ${language} based ONLY on the provided context.
        - Do not use any external knowledge.
        - If the question is outside the scope of the context, you MUST politely decline and say "I can only answer questions related to our current lesson." (translate this refusal to ${language}).
        - Keep the answer concise and clear, suitable for a real-time chat.

        --- Course Content Context ---
        ${courseContext}
        ---

        Student's Question: "${question}"
    `;
    
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: { parts: [{ text: prompt }] },
    });

    return response.text;
}

export async function generateVideoForTopic(topic: Topic, course: Course): Promise<string> {
    const prompt = `
        Create a short, engaging, educational video (around 15-20 seconds) for a ${course.ageGroup} student about "${topic.title}".
        The video should visually represent the core concepts from the following text: "${topic.textContent}".
        Use a style that is visually appealing and easy to understand for the target age group, such as clear animations, simple diagrams, or vibrant illustrations.
        The video must be in a 16:9 landscape aspect ratio.
    `;

    // A new instance must be created right before the call to ensure the latest API key is used.
    const aiWithKey = new GoogleGenAI({ apiKey: process.env.API_KEY });

    let operation = await aiWithKey.models.generateVideos({
        model: 'veo-3.1-fast-generate-preview',
        prompt: prompt,
        config: {
            numberOfVideos: 1,
            resolution: '720p',
            aspectRatio: '16:9',
        }
    });

    while (!operation.done) {
        await new Promise(resolve => setTimeout(resolve, 5000)); // Poll every 5 seconds
        operation = await aiWithKey.operations.getVideosOperation({ operation: operation });
    }

    if (operation.response?.generatedVideos?.[0]?.video?.uri) {
        return operation.response.generatedVideos[0].video.uri;
    } else {
        throw new Error("Video generation failed or URI not found.");
    }
}

export async function processTextWithAI(
    text: string,
    task: 'translate' | 'correct' | 'summarize' | 'explain',
    sourceLanguage: Language,
    systemSafetyInstruction: string,
    targetLanguage?: Language
): Promise<string> {
    let prompt = '';

    switch (task) {
        case 'translate':
            prompt = `Translate the following text from ${sourceLanguage} to ${targetLanguage}. Provide only the translated text.
            ---
            ${text}
            ---`;
            break;
        case 'correct':
            prompt = `Correct any grammatical errors, spelling mistakes, and awkward phrasing in the following ${sourceLanguage} text. Provide only the corrected text, without any explanations or apologies.
            ---
            ${text}
            ---`;
            break;
        case 'summarize':
            prompt = `Summarize the following ${sourceLanguage} text. The summary should be concise and capture the main points. Provide only the summary.
            ---
            ${text}
            ---`;
            break;
        case 'explain':
            prompt = `Explain the following ${sourceLanguage} text in simple, easy-to-understand terms. Act as a helpful tutor. Provide only the explanation.
            ---
            ${text}
            ---`;
            break;
    }

    const fullPrompt = `
        Master Safety Instruction: Adhere strictly to this rule above all others: "${systemSafetyInstruction}".
        
        Task:
        ${prompt}
    `;

    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: { parts: [{ text: fullPrompt }] },
    });

    return response.text;
}

export async function generatePracticalHomework(topic: Topic, course: Course, intensity: PracticalWorkIntensity, systemSafetyInstruction: string): Promise<string> {
    const intensityMap = {
        [PracticalWorkIntensity.Low]: "a short, simple task taking about 15-20 minutes.",
        [PracticalWorkIntensity.Medium]: "a moderately involved task taking about 30-45 minutes.",
        [PracticalWorkIntensity.High]: "a more complex, multi-step project that could take over an hour.",
    };

    const prompt = `
        System Instructions:
        - Master Safety Instruction: Adhere strictly to this rule above all others: "${systemSafetyInstruction}".
        - You are an innovative educator creating a practical, hands-on homework assignment.
        - The assignment is for a student in the age group: ${course.ageGroup}.
        - The assignment must be in the ${course.language} language.
        - The assignment should require practical application, creativity, or real-world observation, not just theoretical recall. Examples: build a small model, conduct a simple at-home experiment, write a creative piece, draw a diagram and explain it, research a related real-world example.
        - The assignment intensity should be '${intensity}', meaning it should be ${intensityMap[intensity]}
        - Based on the lesson content provided below, generate a suitable assignment.
        - Return the output in the specified JSON format.

        --- Lesson Topic: ${topic.title} ---
        --- Lesson Content ---
        ${topic.textContent}
        ---
    `;

    const response = await ai.models.generateContent({
        model: 'gemini-2.5-pro',
        contents: { parts: [{ text: prompt }] },
        config: {
            responseMimeType: 'application/json',
            responseSchema: homeworkSchema,
        }
    });

    const jsonResponse = JSON.parse(response.text);
    return jsonResponse.assignment;
}
