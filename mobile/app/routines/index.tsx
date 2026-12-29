import AppText from "@/components/AppText";
import AppTextInput from "@/components/AppTextInput";
import {Pressable, Text, useWindowDimensions, View} from "react-native";
import {MaterialCommunityIcons} from "@expo/vector-icons";
import {router, Stack, useLocalSearchParams, useNavigation} from "expo-router";
import {useEffect, useState} from "react";
import {api} from "@/constants/axios";
import Modal from "@/components/AppModal";
import * as Haptics from "expo-haptics"
import DraggableFlatList from "react-native-draggable-flatlist/src/components/DraggableFlatList";
import {GestureHandlerRootView} from "react-native-gesture-handler";
import {Exercise, useUser} from "@/components/UserProvider";
import {ScaleDecorator} from "react-native-draggable-flatlist";

export default function CreateRoutine(){
    const {exercisesNames} = useLocalSearchParams<{exercisesNames: string}>();
    const [exercises, setExercises] = useState<Exercise[]>([]);
    const [routineTitle, setRoutineTitle] = useState("")
    const [isDiscardModalVisible, setIsDiscardModalVisible] = useState(false)
    const isChanged = exercises.length > 0 && routineTitle.trim() !== ''
    const {width, height} = useWindowDimensions()
    const {refreshUser} = useUser()
    const [exercisesIds, setExercisesIds] = useState<string[]>([])

    const fetchExercises = async () => {
        try {
            const tokens = exercisesNames.split(',')
            const exercisesNamesArr: string[] = []
            tokens.forEach((token) => exercisesNamesArr.push(token))

            const response = await api.post("/exercises-by-names",
                exercisesNamesArr
            )

            const newExercises: Exercise[] = response.data;

            setExercisesIds(newExercises.map((ex) => ex.id))

            const uniqueExercises = newExercises.filter(
                newEx => !exercises.some(ex => ex.name === newEx.name)
            );

            setExercises([...exercises, ...uniqueExercises]);
        } catch (e) {
            console.log(e);
        }
    }
    useEffect(() =>{
        if(exercisesNames){
            fetchExercises()
        }
    },[exercisesNames])

    const navigation = useNavigation();

    useEffect(() => {
        let parent = navigation.getParent()
        while(parent) {
            parent.setOptions({ gestureEnabled: false });
            parent = parent.getParent()
        }

        return () => {
            let parent = navigation.getParent()
            while(parent) {
                parent.setOptions({ gestureEnabled: true });
                parent = parent.getParent()
            }
        };
    }, [navigation]);

    const removeExercise = (exerciseName: string) => {
        setExercises(exercises.filter(exercise => exercise.name !== exerciseName))
    }

    const onSave = async () => {
        try {
            await api.post("/routines", {
                name: routineTitle,
                exercises: exercisesIds.map((id) => ({id}))
            });
            await refreshUser();

            router.back()
        } catch (err){
            console.log(err);
        }
    }

    return (
        <View style={{ flex: 1, backgroundColor: "black"}} className="p-4">
            <Stack.Screen
                options={{
                    headerLeft: () => (
                        <Pressable
                            onPress={() => {
                                if(isChanged) {
                                    setIsDiscardModalVisible(true)
                                } else {
                                    if (router.canGoBack()) {
                                        router.back()
                                    } else {
                                        router.replace("/")
                                    }
                                }
                            }}
                            hitSlop={10}
                            className="justify-center items-center">
                            <Text
                                className="px-4 text-[#008CFF] text-lg"
                            >
                                Cancel
                            </Text>
                        </Pressable>
                    ),
                    headerRight: () => (
                        <Pressable
                            disabled={!isChanged}
                            onPress={onSave}
                            hitSlop={10}
                            className={`justify-center items-center 
                            `}
                        >
                            <AppText
                                className={`px-4 text-[#008CFF] text-lg
                                ${isChanged ? 'text-[#008CFF]' : 'text-[#5C5C5E]'}
                                `}
                            >
                                Save
                            </AppText>
                        </Pressable>

                    ),
                }}
            />
            <Modal
                isVisible={isDiscardModalVisible}
                useNativeDriver={true}
                className="items-center justify-center"
            >
                <View style={{ height: height * 0.24,
                    width: width * 0.85,
                    backgroundColor: '#161618'
                }}
                      className="p-5 items-center rounded-2xl"
                >
                    <AppText
                        className="mt-2 text-center"
                    >Are you sure you want to discard the routine?</AppText>
                    <Pressable
                        className="bg-[#2C2C2E] w-full mt-5 p-2 rounded-xl items-center"
                        onPress={() => {
                            if(router.canGoBack())
                                router.back()
                            else router.replace("/")
                        }}
                    >
                        <AppText
                            className="text-red-500"
                        >
                            Discard routine
                        </AppText>
                    </Pressable>
                    <Pressable
                        className="bg-[#2C2C2E] mt-5 w-full p-2 rounded-xl items-center"
                        onPress={() => setIsDiscardModalVisible(false)}
                    >
                        <AppText>
                            Cancel
                        </AppText>
                    </Pressable>
                </View>
            </Modal>
            <AppTextInput
                placeholder="Routine title"
                value={routineTitle}
                onChangeText={(value) => setRoutineTitle(value)}
                className="text-2xl mt-2"
            />
            <View className="mt-4 h-px bg-gray-900"/>
            <GestureHandlerRootView>
                <DraggableFlatList
                    contentContainerClassName="h-full"
                    data={exercises}
                    onDragEnd={({ data}) => setExercises(data)}
                    keyExtractor={(item) => item.id}
                    ListEmptyComponent={() => (
                        <View
                            className="items-center justify-center mt-35 px-5"
                        >
                            <AppText className="text-center">Get started by adding an exercise to your routine.</AppText>
                        </View>
                    )}
                    renderItem={({item, drag}) => (
                        <ScaleDecorator>
                            <Pressable
                                className={`p-3 mt-1 justify-between flex-row`}
                                onLongPress={drag}
                            >
                                <View>
                                    <AppText className="text-white">{item.name}</AppText>
                                    <AppText className="mb-1 text-[#8a8a91] mt-1">{item.primaryMuscle.name}</AppText>
                                </View>
                                <Pressable onPress={() => removeExercise(item.name)}>
                                    <MaterialCommunityIcons name="trash-can-outline" color="red" size={24}/>
                                </Pressable>
                            </Pressable>
                        </ScaleDecorator>
                    )}
                    ListFooterComponent={() => (
                        <Pressable
                            className="mt-8 flex-row w-full py-2 justify-center items-center active:opacity-80 rounded-xl bg-[#0189F9]"
                            onPress={async () => {
                                await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)
                                router.push({
                                    pathname: "/routines/add-exercise",
                                    params: {"returnTo": "/routines"}
                                })
                            }}
                        >
                            <MaterialCommunityIcons name="plus" color="white" size={24}/>
                            <AppText
                                className="ms-2"
                            >Add exercise</AppText>
                        </Pressable>
                    )}
                />
            </GestureHandlerRootView>
        </View>
    )
}
