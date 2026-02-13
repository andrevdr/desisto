import React, { useState, useEffect } from "react";
import { View, Platform, KeyboardAvoidingView, Text } from "react-native";
import {
    Bubble,
    GiftedChat,
} from "react-native-gifted-chat";
import firestore from "@react-native-firebase/firestore";
import auth from "@react-native-firebase/auth";
import { useNavigation, useRoute } from "@react-navigation/native";
import { formatTimestamp } from "../../utils/helpers";
import { LinearGradient } from "expo-linear-gradient";

export default function ChatScreen() {
    const [messages, setMessages] = useState([]);
    const { userId, userName } = useRoute().params;
    const currentUser = auth().currentUser;
    const navigation = useNavigation();

    useEffect(() => {
        const chatId = [currentUser.uid, userId].sort().join("_");
        const chatReference = firestore().collection("chats").doc(chatId);

        const unsubscribe = chatReference.onSnapshot((snapshot) => {
            if (snapshot.exists) {
                const chatData = snapshot.data();
                setMessages(chatData.messages);
            }
        });

        return () => unsubscribe();

    }, [userId, currentUser.uid]);

    const onSend = async (newMessages = []) => {
        const chatId = [currentUser.uid, userId].sort().join("_");
        const chatReference = firestore().collection("chats").doc(chatId);

        const formattedMessages = newMessages.map((message) => ({
            ...message,
            createdAt: new Date(message.createdAt),
        }));

        try {
            await chatReference.set(
                {
                    messages: GiftedChat.append(messages, formattedMessages),
                },
                { merge: true }
            );
        } catch (error) {
            console.log("Error updating messages: ", error);
        }
    };

    const renderBubble = (props) => {
        const { currentMessage } = props;
        const isReceived = currentMessage.user._id !== currentUser.uid;

        return (
            <Bubble
                {...props}
                wrapperStyle={{
                    right: {
                        backgroundColor: "#4CAF50",
                    },
                    left: {
                        backgroundColor: "#2196F3",
                        marginLeft: isReceived ? 0 : 10,
                    },
                }}
                containerStyle={{
                    left: {
                        marginLeft: isReceived ? -40 : 0,
                    },
                }}
                textStyle={{
                    right: {
                        color: "#fff",
                    },
                    left: {
                        color: "#fff",
                    },
                }}
            />
        );
    };

    const renderChatFooter = () => {
        return (
            <View style={{ height: 10 }} />
        );
    };

    return (
        <LinearGradient
            colors={["#667eea", "#764ba2"]}
            style={{ flex: 1 }}
        >
            <KeyboardAvoidingView
                style={{ flex: 1 }}
                behavior={Platform.OS === "ios" ? "padding" : undefined}
                keyboardVerticalOffset={Platform.OS === "ios" ? 90 : 0}
            >
                <GiftedChat
                    messages={messages}
                    onSend={(messages) => onSend(messages)}
                    user={{
                        _id: currentUser.uid,
                        name: currentUser.displayName || "Usuário",
                    }}
                    renderBubble={renderBubble}
                    renderChatFooter={renderChatFooter}
                    placeholder="Digite uma mensagem..."
                    alwaysShowSend
                    scrollToBottom
                    showUserAvatar={false}
                />
            </KeyboardAvoidingView>
        </LinearGradient>
    );
}