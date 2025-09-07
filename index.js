const {Client,GatewayIntentBits, AttachmentBuilder}=require('discord.js');
require('dotenv').config();

const {GoogleGenAI} = require('@google/genai');

const ai = new GoogleGenAI({});

async function generateImage(prompt) {
    const response = await ai.models.generateContent({
        model : "gemini-2.5-flash-image-preview",
        contents : prompt
    })

    for (const part of response.candidates[0].content.parts) {
    if (part.text) {
      console.log(part.text);
    } else if (part.inlineData) {
      const imageData = part.inlineData.data;
      const buffer = Buffer.from(imageData, "base64");
      return buffer;
    }
  }
}

async function generateMessage(prompt) {
    const response = await ai.models.generateContent({
        model : "gemini-2.0-flash",
        contents : prompt
    })
    return response.text;
}


const client = new Client({
    //what are intents?
    //Intents are a way to specify which events the bot should receive from the Discord API.
    intents: [
        //GatewayIntentBits is an enumeration that contains all the possible intents. 
        //You can use these intents to specify which events you want to receive.
        GatewayIntentBits.Guilds,  // Enables the bot to receive events related to guilds (servers)
        GatewayIntentBits.GuildMessages,  // Enables the bot to receive messages sent in guilds
        GatewayIntentBits.MessageContent  // Enables the bot to receive the content of messages
    ]
});


//once method is used to listen for a specific event once
client.once('ready', () => {
    console.log('Bot is online!');
});

client.on('messageCreate', async (message)=>{
    const isBot = message.author.bot;

    if(isBot) return;

    // const imageBuffer = await generateImage(message.content);

    // if(imageBuffer){
    //     const attachment = new AttachmentBuilder(imageBuffer, {name : "generated-image.png"});
    //     message.channel.send({files : [attachment]});
    // }

    const content = await generateMessage(message.content);

    if(content){
        message.reply(content);
    }

})

client.login(process.env.DISCORD_TOKEN);