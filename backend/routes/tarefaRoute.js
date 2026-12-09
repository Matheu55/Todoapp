import { Router } from "express";
import { db } from "../database/db.js";
import { tarefa } from "../database/schema.js";
import { eq } from "drizzle-orm";

export const router = Router();

router.post("/", async(req, res)=>{
    try {
        const { content } = req.body;

        if (
            typeof content !== "string" ||
            !content.trim() ||
            content.length > 200
        ) {
            return res.status(400).json({
                message: "Tarefa inválida. Digite entre 1 e 200 caracteres."
            });
        }

        const [novaTarefa] = await db
            .insert(tarefa)
            .values({content})
            .returning();

        res
            .status(201)
            .json({message: "Nova tarefa inserida", tarefa: novaTarefa});
    } catch (error) {
        console.error(error)
        res.status(500).json({message: "Deu pau no servidor"});
    }
});

router.get("/", async(req, res)=> {
    try {
        const getTarefa = await db.select().from(tarefa)

        res.status(200).json(getTarefa);
    } catch (error) {
        console.error(error);
        res.status(500).json({message: "Erro interno no servidor wow"});
    }
});

router.patch("/:idTarefa", async(req, res)=>{
    try {
        const { idTarefa } = req.params;
        
        if(!idTarefa){
            return res.status(400).json({message:"Sem o id não da ne meu"});
        }

        const [editado]  = await db
            .update(tarefa)
            .set({isComplete: true})
            .where(eq(tarefa.id, idTarefa))
            .returning();

            if(!editado){
                return res.status(404).json({message: "Não achei essa tarefa beleza"});
            }

            res.status(200).json({message: "Tarefa atualizada"});

    } catch (error) {
        console.error(error)
        res.status(500).json({message: "Internamente ferrado"});
    }
});

router.delete("/:idTarefa", async (req, res) => {
    try {
        const { idTarefa } = req.params;

        if (!idTarefa) {
            return res.status(400).json({
                message: "Sem o id da tarefa"
            });
        }

        const [deletado] = await db
            .delete(tarefa)
            .where(eq(tarefa.id, Number(idTarefa)))
            .returning();

        if (!deletado) {
            return res.status(404).json({
                message: "Tarefa não encontrada"
            });
        }

        res.status(200).json({
            message: "Tarefa excluída com sucesso",
            tarefa: deletado
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Erro interno no servidor"
        });
    }
});