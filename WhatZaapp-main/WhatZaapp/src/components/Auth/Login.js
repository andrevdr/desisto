import React, { useState } from "react";
import { View, Text, TextInput, TouchableOpacity } from "react-native";
import auth from "@react-native-firebase/auth";
import firestore from "@react-native-firebase/firestore";
import { useNavigation } from "@react-navigation/native";

export default function Login() {
    const [phoneNumber, setPhoneNumber] = useState("");
    const [code, setCode] = useState(""); // ADICIONE ISTO
    const [confirm, setConfirm] = useState(null); // DESCOMENTE ISTO
    const navigation = useNavigation();

    const signInWithPhoneNumber = async () => {
        try {
            // Validar formato do número de telefone
            const phoneRegex = /^\+\d{10,15}$/;
            if (!phoneRegex.test(phoneNumber)) {
                alert("Número inválido. Ex: +5542988704065");
                return;
            }

            const confirmation = await auth().signInWithPhoneNumber(phoneNumber);
            setConfirm(confirmation); // ADICIONE ISTO
        } catch (error) {
            alert("Erro ao enviar código. Por favor, tente novamente mais tarde.");
            console.log("erro ao enviar código: ", error);
        }
    };

    const confirmCode = async () => {
        try {
            // Validar formato do código
            if (!code || code.length !== 6) {
                alert("Código inválido. Por favor, insira um código de 6 dígitos.");
                return;
            }

            const userCredential = await confirm.confirm(code);
            const user = userCredential.user;

            // Verificar se o usuário é novo ou existente
            const userDocument = await firestore()
                .collection("users")
                .doc(user.uid)
                .get();

            if (userDocument.exists) {
                // Usuário existente, navegar para o dashboard
                navigation.navigate("Dashboard");
            } else {
                // Novo usuário, navegar para detalhes
                navigation.navigate("Detail", { uid: user.uid });
            }
        } catch (error) {
            alert("Código inválido. Por favor, insira o código correto");
            console.log("Código inválido", error);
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

                {!confirm ? (
                    <>
                        <Text
                            style={{
                                marginBottom: 20,
                                fontSize: 18,
                                color: "#808080",
                            }}
                        >
                            Número de telefone com código do país:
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
                            placeholder="+5542912345678"
                            value={phoneNumber}
                            onChangeText={setPhoneNumber}
                            keyboardType="phone-pad"
                        />
                        <TouchableOpacity
                            onPress={signInWithPhoneNumber}
                            style={{
                                backgroundColor: "#007BFF",
                                padding: 10,
                                borderRadius: 5,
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
                                Verificar Número
                            </Text>
                        </TouchableOpacity>
                    </>
                ) : (
                    <>
                        <Text
                            style={{
                                marginBottom: 20,
                                fontSize: 18,
                                color: "#808080",
                            }}
                        >
                            Insira o código enviado para seu telefone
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
                            placeholder="Insira o código"
                            value={code}
                            onChangeText={setCode}
                            keyboardType="number-pad"
                        />
                        <TouchableOpacity
                            onPress={confirmCode}
                            style={{
                                backgroundColor: "#007BFF",
                                padding: 10,
                                borderRadius: 5,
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
                                Confirmar Código
                            </Text>
                        </TouchableOpacity>
                    </>
                )}
            </View>
        </View>
    );
}