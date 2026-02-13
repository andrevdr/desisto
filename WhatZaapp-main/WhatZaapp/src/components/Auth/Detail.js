import React, { useState } from "react";
import { View, Text, TextInput, TouchableOpacity } from "react-native";
import auth from "@react-native-firebase/auth";
import firestore from "@react-native-firebase/firestore";
import { useNavigation } from "@react-navigation/native";

export default function Login() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [isSignUp, setIsSignUp] = useState(false);
    const navigation = useNavigation();

    const handleAuth = async () => {
        try {
            let userCredential;
            
            if (isSignUp) {
                // Criar nova conta
                userCredential = await auth().createUserWithEmailAndPassword(email, password);
                
                // Criar documento do usuário no Firestore
                await firestore()
                    .collection("users")
                    .doc(userCredential.user.uid)
                    .set({
                        email: email,
                        createdAt: firestore.FieldValue.serverTimestamp(),
                    });
                
                navigation.navigate("Detail", { uid: userCredential.user.uid });
            } else {
                // Fazer login
                userCredential = await auth().signInWithEmailAndPassword(email, password);
                navigation.navigate("Dashboard");
            }
        } catch (error) {
            if (error.code === 'auth/email-already-in-use') {
                alert('Este email já está em uso!');
            } else if (error.code === 'auth/invalid-email') {
                alert('Email inválido!');
            } else if (error.code === 'auth/weak-password') {
                alert('Senha muito fraca! Use pelo menos 6 caracteres.');
            } else if (error.code === 'auth/user-not-found') {
                alert('Usuário não encontrado!');
            } else if (error.code === 'auth/wrong-password') {
                alert('Senha incorreta!');
            } else {
                alert('Erro: ' + error.message);
            }
            console.log(error);
        }
    };

    return (
        <View
            style={{
                flex: 1,
                backgroundColor: "#000",
                position: "relative",
                padding: 20,
            }}
        >
            <View
                style={{
                    flex: 1,
                    backgroundColor: "#000",
                    position: "absolute",
                    top: 0,
                    left: 0,
                    right: 0,
                    height: "25%",
                }}
            />
            <View
                style={{
                    flex: 1,
                    backgroundColor: "#ADD8E6",
                    borderTopLeftRadius: 100,
                    position: "absolute",
                    top: "25%",
                    left: 0,
                    right: 0,
                    bottom: 0,
                    padding: 20,
                }}
            >  
                <Text
                    style={{
                        fontSize: 32,
                        fontWeight: "bold",
                        marginBottom: 40,
                        marginTop: 20,
                        textAlign: "center",
                    }}
                >
                    WhatZap 2
                </Text>

                <Text
                    style={{
                        marginBottom: 10,
                        fontSize: 18,
                        color: "#808080",
                    }}
                >
                    Email:
                </Text>
                <TextInput
                    style={{
                        height: 50,
                        width: "100%",
                        borderColor: "black",
                        borderWidth: 1,
                        marginBottom: 20,
                        paddingHorizontal: 10,
                        borderRadius: 10,
                        backgroundColor: "#fff",
                    }}
                    placeholder="seu@email.com"
                    value={email}
                    onChangeText={setEmail}
                    keyboardType="email-address"
                    autoCapitalize="none"
                />

                <Text
                    style={{
                        marginBottom: 10,
                        fontSize: 18,
                        color: "#808080",
                    }}
                >
                    Senha:
                </Text>
                <TextInput
                    style={{
                        height: 50,
                        width: "100%",
                        borderColor: "black",
                        borderWidth: 1,
                        marginBottom: 30,
                        paddingHorizontal: 10,
                        borderRadius: 10,
                        backgroundColor: "#fff",
                    }}
                    placeholder="Mínimo 6 caracteres"
                    value={password}
                    onChangeText={setPassword}
                    secureTextEntry
                />

                <TouchableOpacity
                    onPress={handleAuth}
                    style={{
                        backgroundColor: "#007BFF",
                        padding: 15,
                        borderRadius: 10,
                        marginBottom: 20,
                        alignItems: "center",
                    }}
                >
                    <Text
                        style={{
                            color: "white",
                            fontSize: 22,
                            fontWeight: "bold",
                        }}
                    >
                        {isSignUp ? "Criar Conta" : "Entrar"}
                    </Text>
                </TouchableOpacity>

                <TouchableOpacity
                    onPress={() => setIsSignUp(!isSignUp)}
                    style={{
                        alignItems: "center",
                    }}
                >
                    <Text
                        style={{
                            color: "#007BFF",
                            fontSize: 16,
                        }}
                    >
                        {isSignUp 
                            ? "Já tem conta? Fazer login" 
                            : "Não tem conta? Criar agora"}
                    </Text>
                </TouchableOpacity>
            </View>
        </View>
    );
}