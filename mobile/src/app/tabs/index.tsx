// import * as Device from 'expo-device';
// import { Platform, StyleSheet } from 'react-native';
// import { SafeAreaView } from 'react-native-safe-area-context';

// import { AnimatedIcon } from '@/components/animated-icon';
// import { HintRow } from '@/components/hint-row';
// import { ThemedText } from '@/components/themed-text';
// import { ThemedView } from '@/components/themed-view';
// import { WebBadge } from '@/components/web-badge';
// import { BottomTabInset, MaxContentWidth, Spacing } from '@/constants/theme';

// function getDevMenuHint() {
//   if (Platform.OS === 'web') {
//     return <ThemedText type="small">use browser devtools</ThemedText>;
//   }
//   if (Device.isDevice) {
//     return (
//       <ThemedText type="small">
//         shake device or press <ThemedText type="code">m</ThemedText> in terminal
//       </ThemedText>
//     );
//   }
//   const shortcut = Platform.OS === 'android' ? 'cmd+m (or ctrl+m)' : 'cmd+d';
//   return (
//     <ThemedText type="small">
//       press <ThemedText type="code">{shortcut}</ThemedText>
//     </ThemedText>
//   );
// }

// export default function HomeScreen() {
//   return (
//     <ThemedView style={styles.container}>
//       <SafeAreaView style={styles.safeArea}>
//         <ThemedView style={styles.heroSection}>
//           <AnimatedIcon />
//           <ThemedText type="title" style={styles.title}>
//             Welcome to&nbsp;Expo
//           </ThemedText>
//         </ThemedView>

//         <ThemedText type="code" style={styles.code}>
//           get started
//         </ThemedText>

//         <ThemedView type="backgroundElement" style={styles.stepContainer}>
//           <HintRow
//             title="Try editing"
//             hint={<ThemedText type="code">src/app/index.tsx</ThemedText>}
//           />
//           <HintRow title="Dev tools" hint={getDevMenuHint()} />
//           <HintRow
//             title="Fresh start"
//             hint={<ThemedText type="code">npm run reset-project</ThemedText>}
//           />
//         </ThemedView>

//         {Platform.OS === 'web' && <WebBadge />}
//       </SafeAreaView>
//     </ThemedView>
//   );
// }

// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     justifyContent: 'center',
//     flexDirection: 'row',
//   },
//   safeArea: {
//     flex: 1,
//     paddingHorizontal: Spacing.four,
//     alignItems: 'center',
//     gap: Spacing.three,
//     paddingBottom: BottomTabInset + Spacing.three,
//     maxWidth: MaxContentWidth,
//   },
//   heroSection: {
//     alignItems: 'center',
//     justifyContent: 'center',
//     flex: 1,
//     paddingHorizontal: Spacing.four,
//     gap: Spacing.four,
//   },
//   title: {
//     textAlign: 'center',
//   },
//   code: {
//     textTransform: 'uppercase',
//   },
//   stepContainer: {
//     gap: Spacing.three,
//     alignSelf: 'stretch',
//     paddingHorizontal: Spacing.three,
//     paddingVertical: Spacing.four,
//     borderRadius: Spacing.four,
//   },
// });


// import { useEffect, useState } from "react";
// import { View, Text, TextInput, Button, FlatList, StyleSheet, ActivityIndicator, Alert } from "react-native";

// import { User, getUsers, createUser, getUserByName  } from "../services/userService";
// import * as AppleAuthentication from 'expo-apple-authentication';
// import { Platform } from "react-native";

// export default function HomeScreen() {
//     const [users, setUsers] = useState<User[]>([]);
//     const [username, setUsername] = useState("");
//     const [loading, setLoading] = useState(true);
//     const [creating, setCreating] = useState(false);
//     const [error, setError] = useState<string | null>(null);

//     async function loadUsers() {
//         try {
//             setError(null);
//             const data = await getUsers();
//             setUsers(data);
//         } catch (err) {
//             setError("Unable to load users.");
//             console.error(err);
//         } finally {
//             setLoading(false);
//         }
//     }

//     useEffect(() => {
//         loadUsers();
//     }, []);

//     async function handlePress() {
//       try {
//         const credential = await AppleAuthentication.signInAsync({
//           requestedScopes: [
//             AppleAuthentication.AppleAuthenticationScope.FULL_NAME,
//             AppleAuthentication.AppleAuthenticationScope.EMAIL,
//           ],
//         });

//         const userName = credential.fullName?.givenName || "Apple User";

//         if (await getUserByName(userName)) {
//           return Alert.alert("Apple Sign In", "User with this name already exists.");
//         }

//         await createUser({
//           name: userName || "Apple User"
//         });

//         return Alert.alert("Apple Sign In", "Apple Sign In Button has been Pressed.");
//       }
//       catch (e: any) {
//         console.error(e);
//         return Alert.alert("Apple Sign In Error", e.message);
//       }
//       finally {
//         await loadUsers();
//       }
//     }


//     async function handleCreateUser() {
//         const trimmedUsername = username.trim();

//         if (!trimmedUsername) {
//             Alert.alert("Validation", "Please enter a username.");
//             return;
//         }

//         try {
//             setCreating(true);

//             await createUser({ name: trimmedUsername });

//             setUsername("");
//             await loadUsers();
//         } catch (err) {
//             Alert.alert("Error", "Failed to create user.");
//             console.error(err);
//         } finally {
//             setCreating(false);
//         }
//     }

//     return (
//         <View style={styles.container}>
//             <Text style={styles.title}>My Users</Text>

//             <View style={styles.form}>
//                 <TextInput
//                     style={styles.input}
//                     placeholder="Enter Username"
//                     value={username}
//                     onChangeText={setUsername}
//                     autoCapitalize="none"
//                 />

//                 <AppleAuthentication.AppleAuthenticationButton
//                   buttonType={AppleAuthentication.AppleAuthenticationButtonType.SIGN_UP}
//                   buttonStyle={AppleAuthentication.AppleAuthenticationButtonStyle.BLACK}
//                   cornerRadius={8}
//                   style={{ width: 345, height: 40 }}
//                   onPress={handlePress}
//                 />

//                 <Button
//                     title={creating ? "Creating..." : "Create User"}
//                     onPress={handleCreateUser}
//                     disabled={creating}
//                 />
//             </View>

//             {loading ? (
//                 <ActivityIndicator size="large" />
//             ) : error ? (
//                 <View>
//                     <Text style={styles.error}>{error}</Text>
//                     <Button title="Retry" onPress={loadUsers} />
//                 </View>
//             ) : (
//                 <FlatList
//                     data={users}
//                     keyExtractor={(item) => item.id}
//                     renderItem={({ item }) => (
//                         <View style={styles.userCard}>
//                             <Text style={styles.username}>
//                                 {item.name}
//                             </Text>

//                             <Text style={styles.date}>
//                                 {new Date(item.createdAt).toLocaleString()}
//                             </Text>

//                             <Text style={styles.id}>
//                                 {item.id}
//                             </Text>
//                         </View>
//                     )}
//                     ListEmptyComponent={
//                         <Text style={styles.empty}>
//                             No users found.
//                         </Text>
//                     }
//                     onRefresh={loadUsers}
//                     refreshing={loading}
//                 />
//             )}
//         </View>
//     );
// }

// const styles = StyleSheet.create({
//     container: {
//         flex: 1,
//         padding: 24,
//         paddingTop: 70,
//         backgroundColor: "#f5f5f5",
//     },

//     title: {
//         fontSize: 28,
//         fontWeight: "bold",
//         marginBottom: 24,
//     },

//     form: {
//         marginBottom: 24,
//         gap: 12,
//     },

//     input: {
//         backgroundColor: "white",
//         borderWidth: 1,
//         borderColor: "#ddd",
//         borderRadius: 8,
//         padding: 12,
//         fontSize: 16,
//     },

//     userCard: {
//         backgroundColor: "white",
//         padding: 16,
//         borderRadius: 10,
//         marginBottom: 12,
//     },

//     username: {
//         fontSize: 18,
//         fontWeight: "600",
//         marginBottom: 8,
//     },

//     date: {
//         color: "#666",
//         marginBottom: 8,
//     },

//     id: {
//         fontSize: 12,
//         color: "#999",
//     },

//     empty: {
//         textAlign: "center",
//         marginTop: 20,
//         color: "#666",
//     },

//     error: {
//         color: "red",
//         marginBottom: 12,
//     },
// });


// import { getProfile, updateProfile} from "../../services/profileService";
// import { useState } from "react";
// import {
//     View,
//     Text,
//     TextInput,
//     Button,
//     StyleSheet,
//     Alert,
// } from "react-native";

// import { signUp, signIn, signOut, getCurrentSession } from "../../services/authService";
// import { getAuthTest } from "../../services/authenticatedApi";

// export default function HomeScreen() {
//     const [email, setEmail] = useState("");
//     const [password, setPassword] = useState("");

//     async function handleSignUp() {
//         try {
//             const data = await signUp(email, password);

//             Alert.alert(
//                 "Registration",
//                 data.session
//                     ? "Account created and signed in!"
//                     : "Account created. Check your email if confirmation is required."
//             );
//         } catch (error: any) {
//             Alert.alert("Registration failed", error.message);
//         }
//     }

//     async function handleSignIn() {
//         try {
//             const data = await signIn(email, password);

//             Alert.alert(
//                 "Login successful",
//                 `Logged in as ${data.user.email}`
//             );
//         } catch (error: any) {
//             Alert.alert("Login failed", error.message);
//         }
//     }

//     async function handleSignOut() {
//         try {
//             await signOut();

//             Alert.alert("Logout", "You have signed out.");
//         } catch (error: any) {
//             Alert.alert("Logout failed", error.message);
//         }
//     }

//     async function handleCheckSession() {
//         try {
//             const session = await getCurrentSession();

//             Alert.alert(
//                 "Session",
//                 session
//                     ? `Logged in as ${session.user.email}`
//                     : "No active session"
//             );
//         } catch (error: any) {
//             Alert.alert("Error", error.message);
//         }
//     }

//     async function handleProtectedRequest() {
//       try {
//         const data = await getAuthTest();

//         Alert.alert("Protected Request", JSON.stringify(data, null, 2));
//       }
//       catch (error: any) {
//         Alert.alert("Request failed", error.message);
//       }
//     }

//     async function handleGetProfile() {
//       try {
//           const profile = await getProfile();

//           Alert.alert(
//               "My Profile",
//               JSON.stringify(profile, null, 2)
//           );
//       } catch (error: any) {
//           Alert.alert("Error", error.message);
//       }
//     }

//     async function handleUpdateProfile() {
//         try {
//             const profile = await getProfile();

//             profile.displayName = "Abhi";

//             const updatedProfile = await updateProfile(profile.displayName);
        
//             Alert.alert(
//                 "Profile Updated",
//                 JSON.stringify(updatedProfile, null, 2)
//             );
//         } catch (error: any) {
//             Alert.alert("Error", error.message);
//         }
//     }

//     return (
//         <View style={styles.container}>
//             <Text style={styles.title}>Authentication Test</Text>

//             <View style={styles.button}>
//                 <Button
//                     title="Get My Profile"
//                     onPress={handleGetProfile}
//                 />
//             </View>

//             <View style={styles.button}>
//                 <Button
//                     title="Update My Profile"
//                     onPress={handleUpdateProfile}
//                 />
//             </View>

//             <TextInput
//                 style={styles.input}
//                 placeholder="Email"
//                 value={email}
//                 onChangeText={setEmail}
//                 keyboardType="email-address"
//                 autoCapitalize="none"
//                 autoCorrect={false}
//             />

//             <TextInput
//                 style={styles.input}
//                 placeholder="Password"
//                 value={password}
//                 onChangeText={setPassword}
//                 secureTextEntry
//             />

//             <View style={styles.button}>
//                 <Button title="Register" onPress={handleSignUp} />
//             </View>

//             <View style={styles.button}>
//                 <Button title="Login" onPress={handleSignIn} />
//             </View>

//             <View style={styles.button}>
//                 <Button title="Check Session" onPress={handleCheckSession} />
//             </View>

//             <View style={styles.button}>
//                 <Button title="Logout" onPress={handleSignOut} />
//             </View>

//             <View style={styles.button}>
//               <Button title="Protected Request" onPress={handleProtectedRequest} />
//             </View>
//         </View>

        
//     );
// }

// const styles = StyleSheet.create({
//     container: {
//         flex: 1,
//         justifyContent: "center",
//         padding: 24,
//         backgroundColor: "#f5f5f5",
//     },

//     title: {
//         fontSize: 28,
//         fontWeight: "bold",
//         marginBottom: 24,
//     },

//     input: {
//         backgroundColor: "white",
//         borderWidth: 1,
//         borderColor: "#ddd",
//         borderRadius: 8,
//         padding: 12,
//         marginBottom: 12,
//     },

//     button: {
//         marginBottom: 12,
//     },
// });




import { View, Text, StyleSheet } from "react-native";
import { useAuth } from "@/context/AuthContext";
import { getDiaryEntries } from "@/services/diaryService";

export default function HomeScreen() {
    const { user } = useAuth();
    getEntries();

    async function getEntries() {
        await getDiaryEntries();
    }

    return (
        <View style={styles.container}>
            <Text style={styles.greeting}>Welcome back.</Text>

            <Text style={styles.email}>
                {user?.email}
            </Text>

            <View style={styles.card}>
                <Text style={styles.cardTitle}>
                    Your story is still being written.
                </Text>

                <Text style={styles.cardDescription}>
                    Save the moments that make you smile.
                    Remember what you've overcome.
                    Keep moving forward.
                </Text>
            </View>

            <Text style={styles.comingSoon}>
                Your memories and diary are coming soon.
            </Text>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#F7F6F2",
        padding: 24,
        paddingTop: 10,
    },
    greeting: {
        fontSize: 32,
        fontWeight: "700",
        color: "#20201E",
    },
    email: {
        fontSize: 15,
        color: "#77756F",
        marginTop: 8,
        marginBottom: 36,
    },
    card: {
        backgroundColor: "#303D35",
        padding: 24,
        borderRadius: 18,
    },
    cardTitle: {
        fontSize: 23,
        fontWeight: "700",
        color: "#FFFFFF",
        marginBottom: 14,
        lineHeight: 31,
    },
    cardDescription: {
        fontSize: 16,
        color: "#E4E9E4",
        lineHeight: 25,
    },
    comingSoon: {
        fontSize: 14,
        color: "#77756F",
        marginTop: 28,
        textAlign: "center",
    },
});
