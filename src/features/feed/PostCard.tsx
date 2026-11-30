import { useState } from "react";
import { Image, Pressable, StyleSheet, Text, View } from "react-native";
import type { Post } from "../../api/types";
import { Avatar, Button } from "../../components/ui";
import { colors, fonts, styles as s } from "../../theme";
import {
  criterionScores,
  memberOf,
  ownReview,
  photoUrls,
  reviewQuestions,
  scoreText,
} from "./model";
function ReviewText({ text, color }: { text: string; color: string }) {
  const [expanded, setExpanded] = useState(false);
  const compact = text.replace(/\s+/g, " ").trim();
  const canExpand = compact.length > 180;
  const preview = compact.slice(0, 180).replace(/\s+\S*$/, "");
  return (
    <View>
      <Text style={s.text}>
        {canExpand && !expanded ? `${preview}…` : text}
      </Text>
      {canExpand && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${expanded ? "Recolher" : "Expandir"} avaliação`}
          accessibilityState={{ expanded }}
          onPress={() => setExpanded((value) => !value)}
          style={{
            alignSelf: "flex-start",
            minHeight: 44,
            justifyContent: "center",
          }}
        >
          <Text style={[s.label, { color }]}>
            {expanded ? "Ler menos" : "Ler mais"}
          </Text>
        </Pressable>
      )}
    </View>
  );
}
export function PostCard({
  post,
  userId,
  onOpenCouple,
  onReview,
}: {
  post: Post;
  userId: string;
  onOpenCouple: () => void;
  onReview: (edit: boolean) => void;
}) {
  const [photo, setPhoto] = useState(0);
  const [failed, setFailed] = useState<string | null>(null);
  const photos = photoUrls(post.fotosUrls);
  const current = photos[photo % Math.max(photos.length, 1)];
  return (
    <View style={c.card}>
      <Pressable
        accessibilityRole="button"
        onPress={onOpenCouple}
        style={c.header}
      >
        <View style={s.row}>
          <Avatar name={post.usuarioANome} uri={post.usuarioAFotoUrl} />
          <Avatar
            name={post.usuarioBNome}
            uri={post.usuarioBFotoUrl}
            color={colors.orange}
          />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={c.names}>
            {post.usuarioANome} & {post.usuarioBNome}
          </Text>
          <Text style={s.caption}>
            {post.dataPostagem?.slice(0, 10).split("-").reverse().join("/") ??
              "Memória compartilhada"}
          </Text>
        </View>
      </Pressable>
      <View style={c.media}>
        {current && failed !== current ? (
          <Image
            source={{ uri: current }}
            style={StyleSheet.absoluteFill}
            onError={() => setFailed(current)}
            accessibilityLabel={`Foto ${photo + 1} de ${photos.length} em ${post.lugarNome}`}
            resizeMode="cover"
          />
        ) : (
          <View style={c.noPhoto}>
            <Text style={{ color: colors.orange, fontSize: 44 }}>♡</Text>
            <Text style={s.subtitle}>Uma memória de vocês</Text>
          </View>
        )}
        {photos.length > 1 && (
          <View style={c.photoNav}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Foto anterior"
              style={c.arrow}
              onPress={() =>
                setPhoto((value) => (value - 1 + photos.length) % photos.length)
              }
            >
              <Text style={c.arrowText}>‹</Text>
            </Pressable>
            <Text style={c.counter}>
              {photo + 1}/{photos.length}
            </Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Próxima foto"
              style={c.arrow}
              onPress={() => setPhoto((value) => (value + 1) % photos.length)}
            >
              <Text style={c.arrowText}>›</Text>
            </Pressable>
          </View>
        )}
      </View>
      <View style={c.body}>
        <View style={[s.row, { flexWrap: "nowrap" }]}>
          <View style={{ flex: 1 }}>
            <Text style={s.caption}>{post.categoriaNome}</Text>
            <Text style={c.place}>{post.lugarNome}</Text>
          </View>
          <View style={c.score}>
            <Text
              style={{
                fontFamily: fonts.heading,
                fontSize: 24,
                color: colors.coral,
              }}
            >
              {scoreText(post.notaMediaCasal)}
            </Text>
            <Text style={s.caption}>do casal</Text>
          </View>
        </View>
        <View style={[s.row, { alignItems: "flex-start", flexWrap: "nowrap" }]}>
          {[
            {
              name: post.usuarioANome,
              score: post.notaMediaA,
              review: post.descA,
              color: colors.coral,
            },
            {
              name: post.usuarioBNome,
              score: post.notaMediaB,
              review: post.descB,
              color: colors.orange,
            },
          ].map((member, index) => (
            <View
              key={index}
              style={{
                flex: 1,
                borderLeftColor: member.color,
                borderLeftWidth: 3,
                paddingLeft: 10,
                gap: 5,
              }}
            >
              <Text style={[s.label, { color: member.color }]}>
                {member.name}
              </Text>
              <Text style={[s.title, { color: member.color, fontSize: 23 }]}>
                {member.score == null
                  ? "Seu olhar vem aí"
                  : scoreText(member.score)}
              </Text>
              {member.review ? (
                <ReviewText
                  key={member.review}
                  text={member.review}
                  color={member.color}
                />
              ) : (
                <Text style={s.caption}>Ainda não avaliou.</Text>
              )}
            </View>
          ))}
        </View>
        <View style={{ gap: 14 }}>
          {reviewQuestions.map((question, index) => {
            const left = criterionScores(post, "a")[index] ?? null;
            const right = criterionScores(post, "b")[index] ?? null;
            return (
              <View key={question} style={{ gap: 6 }}>
                <Text style={[s.caption, { textAlign: "center" }]}>
                  {question}
                </Text>
                <View style={[s.row, { flexWrap: "nowrap" }]}>
                  <Text style={[s.label, { color: colors.coral, width: 28 }]}>
                    {scoreText(left)}
                  </Text>
                  <View
                    style={{
                      flex: 1,
                      backgroundColor: colors.rose,
                      height: 6,
                      borderRadius: 3,
                    }}
                  >
                    <View
                      style={{
                        alignSelf: "flex-end",
                        height: 6,
                        backgroundColor: colors.coral,
                        width: `${Math.max(0, Math.min(10, left ?? 0)) * 10}%`,
                        borderRadius: 3,
                      }}
                    />
                  </View>
                  <View
                    style={{
                      flex: 1,
                      backgroundColor: "#FFF1E7",
                      height: 6,
                      borderRadius: 3,
                    }}
                  >
                    <View
                      style={{
                        height: 6,
                        backgroundColor: colors.orange,
                        width: `${Math.max(0, Math.min(10, right ?? 0)) * 10}%`,
                        borderRadius: 3,
                      }}
                    />
                  </View>
                  <Text
                    style={[
                      s.label,
                      { color: colors.orange, width: 28, textAlign: "right" },
                    ]}
                  >
                    {scoreText(right)}
                  </Text>
                </View>
              </View>
            );
          })}
        </View>
        {memberOf(post, userId) && (
          <Button
            title={
              ownReview(post, userId)
                ? "Editar minha avaliação"
                : "Preencher minha metade"
            }
            secondary
            onPress={() => onReview(ownReview(post, userId))}
          />
        )}
      </View>
    </View>
  );
}
const c = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: 22,
    borderColor: colors.line,
    borderWidth: 1,
    overflow: "hidden",
    marginBottom: 20,
  },
  header: { padding: 15, gap: 12, flexDirection: "row", alignItems: "center" },
  names: { fontFamily: fonts.bold, fontSize: 14, color: colors.ink },
  media: { width: "100%", aspectRatio: 1.6, backgroundColor: "#F3E7E7" },
  noPhoto: { flex: 1, alignItems: "center", justifyContent: "center", gap: 8 },
  photoNav: {
    position: "absolute",
    bottom: 10,
    left: 10,
    right: 10,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  arrow: {
    backgroundColor: "#261D2DCC",
    borderRadius: 24,
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  arrowText: { color: "#FFF", fontSize: 30 },
  counter: {
    color: "#FFF",
    backgroundColor: "#261D2DCC",
    padding: 8,
    borderRadius: 12,
    fontFamily: fonts.medium,
  },
  body: { padding: 18, gap: 20 },
  place: {
    fontFamily: fonts.heading,
    fontSize: 23,
    color: colors.ink,
    marginTop: 4,
  },
  score: {
    borderRadius: 18,
    padding: 12,
    alignItems: "center",
    backgroundColor: colors.rose,
    minWidth: 74,
  },
});
