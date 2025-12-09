import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
} from "react-native";
import { useRouter } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";

export default function ConfirmCode({ route }) {
  const { email, senha } = route.params;
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleConfirm = async () => {
    setError("");
    if (!code) {
      setError("Por favor, insira o código de confirmação.");
      return;
    }

    setLoading(true);
    try {
      const API_URL = process.env.EXPO_PUBLIC_API_URL || "https://silent-delly-igoty1910-d4780979.koyeb.app";
      const response = await fetch(`${API_URL}/api/clientes/confirm-signup`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, code, senha }),
      });

      const data = await response.json();

      if (data.success && data.token) {
        await AsyncStorage.setItem("authToken", data.token);
        const decodedToken = JSON.parse(atob(data.token.split(".")[1]));
        await AsyncStorage.setItem("UserId", decodedToken.id.toString());
        if (decodedToken.nome) {
          await AsyncStorage.setItem("UserName", decodedToken.nome.toString());
        }
        router.push("/home/home");
      } else {
        setError(data.message || "Código inválido ou expirado.");
      }
    } catch (err) {
      console.error("Erro ao confirmar código:", err);
      setError("Erro ao confirmar código. Tente novamente.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Confirmação de Cadastro</Text>
      <Text style={styles.description}>
        Insira o código enviado para o seu email para concluir o cadastro.
      </Text>

      <TextInput
        style={styles.input}
        placeholder="Código de Confirmação"
        placeholderTextColor="#999"
        value={code}
        onChangeText={setCode}
        keyboardType="numeric"
      />

      <TouchableOpacity style={styles.button} onPress={handleConfirm} disabled={loading}>
        <Text style={styles.buttonText}>{loading ? "Confirmando..." : "Confirmar"}</Text>
      </TouchableOpacity>

      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: "#0B2A3A",
    justifyContent: "center",
  },
  title: {
    fontSize: 24,
    color: "#FFF",
    textAlign: "center",
    marginBottom: 20,
  },
  description: {
    fontSize: 16,
    color: "#E8F1F2",
    textAlign: "center",
    marginBottom: 30,
  },
  input: {
    backgroundColor: "#E8F1F2",
    borderRadius: 10,
    padding: 15,
    fontSize: 16,
    marginBottom: 20,
    color: "#000",
  },
  button: {
    backgroundColor: "#006494",
    borderRadius: 10,
    paddingVertical: 15,
    alignItems: "center",
  },
  buttonText: {
    color: "#FFF",
    fontSize: 16,
    fontWeight: "bold",
  },
  error: {
    color: "red",
    textAlign: "center",
    marginTop: 10,
  },
});